import { GoogleGenAI } from "@google/genai";
import type {
  AIGenerateRequest,
  AIGenerateResponse,
  BackgroundPattern,
  FontFamilyOption,
  OGDocument,
  OGLayer,
} from "@/types/og";
import type { OGImageAIProvider } from "./provider";

interface StructuredDesignPlan {
  layoutVariant: "left-split" | "centered" | "editorial" | "terminal-right";
  backgroundMode: "gradient" | "solid";
  backgroundColors: [string, string];
  gradientAngle: number;
  pattern: BackgroundPattern;
  patternColor: string;
  patternOpacity: number;
  accentColor: string;
  headlineColor: string;
  mutedColor: string;
  fontFamily: FontFamilyOption;
  badgeText: string;
  artworkPrompt: string;
  svgArtwork?: string;
  conceptSummary: string;
}

const RASTER_QUOTA_CACHE = new Map<string, number>();

function sanitizeVectorSvg(raw?: string): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  const match = trimmed.match(/<svg[\s\S]*<\/svg>/i);
  if (!match) return undefined;
  let svg = match[0];

  // Block dangerous tags/attributes/external fetches (allow standard SVG xmlns URL)
  const withoutXmlns = svg.replace(
    /xmlns(?::xlink)?\s*=\s*["']https?:\/\/www\.w3\.org\/[^"']*["']/gi,
    ""
  );
  const forbidden = /(<script|<foreignObject|<iframe|<object|<embed|<text|<tspan|<image|\bon[a-z]+\s*=|javascript:|https?:\/\/)/i;
  if (forbidden.test(withoutXmlns)) return undefined;

  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox\s*=/i.test(svg)) {
    svg = svg.replace(/^<svg/i, '<svg viewBox="0 0 1200 630"');
  }
  if (!/\bwidth\s*=/i.test(svg)) {
    svg = svg.replace(/^<svg/i, '<svg width="1200"');
  }
  if (!/\bheight\s*=/i.test(svg)) {
    svg = svg.replace(/^<svg/i, '<svg height="630"');
  }

  const b64 = Buffer.from(svg, "utf8").toString("base64");
  return `data:image/svg+xml;base64,${b64}`;
}

const VALID_PATTERNS: BackgroundPattern[] = [
  "none",
  "grid",
  "dots",
  "radial-glow",
  "diagonal",
  "circuit",
];

const VALID_FONTS: FontFamilyOption[] = [
  "Geist",
  "Inter",
  "Geist Mono",
  "Space Grotesk",
  "Plus Jakarta Sans",
  "Playfair Display",
];

function sanitizeHex(color: string | undefined, fallback: string): string {
  if (!color || typeof color !== "string") return fallback;
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  return fallback;
}

function buildDocumentFromPlan(
  input: AIGenerateRequest,
  plan: StructuredDesignPlan,
  artworkDataUrl?: string,
  reasoningModel?: string,
  imageModel?: string | null
): OGDocument {
  const idBase = `ai-${Date.now()}`;
  const headline = input.title.trim() || input.brandName.trim() || "Untitled Project";
  const description = input.description.trim();
  const brand = input.brandName.trim();
  const badge = (plan.badgeText || brand || input.style).toUpperCase().slice(0, 38);

  const layers: OGLayer[] = [];
  const noShadow = {
    enabled: false,
    color: "rgba(0,0,0,0.45)",
    blur: 24,
    offsetX: 0,
    offsetY: 12,
  };

  if (plan.layoutVariant === "centered") {
    layers.push({
      id: `${idBase}-badge`,
      name: "AI Concept Badge",
      type: "text",
      visible: true,
      locked: false,
      x: 410,
      y: 96,
      width: 380,
      height: 44,
      rotation: 0,
      opacity: 1,
      content: badge,
      fontFamily: "Geist Mono",
      fontSize: 15,
      fontWeight: 700,
      color: plan.accentColor,
      textAlign: "center",
      letterSpacing: 1.5,
      lineHeight: 1.2,
      backgroundColor: "rgba(15, 23, 42, 0.72)",
      paddingX: 18,
      paddingY: 10,
      borderRadius: 999,
      shadow: noShadow,
    });

    layers.push({
      id: `${idBase}-title`,
      name: "Project Title",
      type: "text",
      visible: true,
      locked: false,
      x: 110,
      y: 175,
      width: 980,
      height: 185,
      rotation: 0,
      opacity: 1,
      content: headline,
      fontFamily: plan.fontFamily,
      fontSize: headline.length > 42 ? 52 : 64,
      fontWeight: 800,
      color: plan.headlineColor,
      textAlign: "center",
      letterSpacing: -1.5,
      lineHeight: 1.12,
      shadow: noShadow,
    });

    if (description) {
      layers.push({
        id: `${idBase}-desc`,
        name: "Project Description",
        type: "text",
        visible: true,
        locked: false,
        x: 180,
        y: 382,
        width: 840,
        height: 92,
        rotation: 0,
        opacity: 1,
        content: description,
        fontFamily: "Inter",
        fontSize: 24,
        fontWeight: 400,
        color: plan.mutedColor,
        textAlign: "center",
        letterSpacing: 0,
        lineHeight: 1.4,
        shadow: noShadow,
      });
    }

    if (input.logoDataUrl) {
      layers.push({
        id: `${idBase}-logo`,
        name: "Brand Logo",
        type: "image",
        visible: true,
        locked: false,
        x: 564,
        y: 498,
        width: 72,
        height: 72,
        rotation: 0,
        opacity: 1,
        src: input.logoDataUrl,
        fit: "contain",
        borderRadius: 16,
        borderColor: "transparent",
        borderWidth: 0,
        shadow: noShadow,
      });
    } else if (brand) {
      layers.push({
        id: `${idBase}-brand`,
        name: "Brand Name",
        type: "text",
        visible: true,
        locked: false,
        x: 380,
        y: 504,
        width: 440,
        height: 44,
        rotation: 0,
        opacity: 1,
        content: brand,
        fontFamily: "Geist Mono",
        fontSize: 20,
        fontWeight: 600,
        color: plan.headlineColor,
        textAlign: "center",
        letterSpacing: 0,
        lineHeight: 1.2,
        shadow: noShadow,
      });
    }
  } else {
    // Left-aligned / split composition ensuring crisp typography legibility
    if (input.logoDataUrl) {
      layers.push({
        id: `${idBase}-logo`,
        name: "Brand Logo",
        type: "image",
        visible: true,
        locked: false,
        x: 78,
        y: 78,
        width: 68,
        height: 68,
        rotation: 0,
        opacity: 1,
        src: input.logoDataUrl,
        fit: "contain",
        borderRadius: 14,
        borderColor: "rgba(255,255,255,0.16)",
        borderWidth: 1,
        shadow: noShadow,
      });
    }

    layers.push({
      id: `${idBase}-badge`,
      name: "Style Tag",
      type: "text",
      visible: true,
      locked: false,
      x: input.logoDataUrl ? 166 : 78,
      y: 92,
      width: 380,
      height: 40,
      rotation: 0,
      opacity: 1,
      content: badge,
      fontFamily: "Geist Mono",
      fontSize: 15,
      fontWeight: 700,
      color: plan.accentColor,
      textAlign: "left",
      letterSpacing: 1.4,
      lineHeight: 1.2,
      backgroundColor: "rgba(15, 23, 42, 0.72)",
      paddingX: 16,
      paddingY: 9,
      borderRadius: 999,
      shadow: noShadow,
    });

    layers.push({
      id: `${idBase}-title`,
      name: "Project Title",
      type: "text",
      visible: true,
      locked: false,
      x: 78,
      y: 184,
      width: plan.layoutVariant === "terminal-right" ? 640 : 880,
      height: 185,
      rotation: 0,
      opacity: 1,
      content: headline,
      fontFamily: plan.fontFamily,
      fontSize: headline.length > 42 ? 52 : 62,
      fontWeight: 800,
      color: plan.headlineColor,
      textAlign: "left",
      letterSpacing: -1.5,
      lineHeight: 1.12,
      shadow: noShadow,
    });

    if (description) {
      layers.push({
        id: `${idBase}-desc`,
        name: "Project Description",
        type: "text",
        visible: true,
        locked: false,
        x: 78,
        y: 382,
        width: plan.layoutVariant === "terminal-right" ? 620 : 800,
        height: 92,
        rotation: 0,
        opacity: 1,
        content: description,
        fontFamily: "Inter",
        fontSize: 24,
        fontWeight: 400,
        color: plan.mutedColor,
        textAlign: "left",
        letterSpacing: 0,
        lineHeight: 1.42,
        shadow: noShadow,
      });
    }

    if (brand) {
      layers.push({
        id: `${idBase}-brand`,
        name: "Website / Brand",
        type: "text",
        visible: true,
        locked: false,
        x: 78,
        y: 508,
        width: 460,
        height: 44,
        rotation: 0,
        opacity: 1,
        content: brand,
        fontFamily: "Geist Mono",
        fontSize: 21,
        fontWeight: 600,
        color: plan.accentColor,
        textAlign: "left",
        letterSpacing: 0,
        lineHeight: 1.2,
        shadow: noShadow,
      });
    }

    if (plan.layoutVariant === "terminal-right" && !artworkDataUrl) {
      layers.push({
        id: `${idBase}-card`,
        name: "Accent Card",
        type: "shape",
        shapeKind: "code-window",
        visible: true,
        locked: false,
        x: 760,
        y: 120,
        width: 370,
        height: 390,
        rotation: 0,
        opacity: 0.92,
        fill: "#121A2B",
        strokeColor: plan.accentColor,
        strokeWidth: 2,
        borderRadius: 18,
        shadow: {
          enabled: true,
          color: "rgba(0,0,0,0.5)",
          blur: 28,
          offsetX: 0,
          offsetY: 14,
        },
      });
      layers.push({
        id: `${idBase}-code`,
        name: "Code Preview",
        type: "text",
        visible: true,
        locked: false,
        x: 788,
        y: 190,
        width: 315,
        height: 260,
        rotation: 0,
        opacity: 1,
        content: `// ${brand || "project"}\nconst status = "live";\n\nexport const config = {\n  style: "${input.style.toLowerCase()}",\n  ready: true,\n};`,
        fontFamily: "Geist Mono",
        fontSize: 17,
        fontWeight: 500,
        color: plan.headlineColor,
        textAlign: "left",
        letterSpacing: 0,
        lineHeight: 1.6,
        shadow: noShadow,
      });
    }
  }

  return {
    id: idBase,
    title: headline,
    width: 1200,
    height: 630,
    background: {
      mode: artworkDataUrl ? "image" : plan.backgroundMode,
      solidColor: plan.backgroundColors[0],
      gradient: {
        kind: "linear",
        angle: plan.gradientAngle,
        stops: [
          { color: plan.backgroundColors[0], position: 0 },
          { color: plan.backgroundColors[1], position: 100 },
        ],
      },
      imageSrc: artworkDataUrl,
      imageFit: "cover",
      imageOpacity: 1,
      overlayColor: plan.backgroundColors[0],
      overlayOpacity: artworkDataUrl
        ? artworkDataUrl.startsWith("data:image/svg+xml")
          ? 0.2
          : 0.5
        : 0,
      pattern: artworkDataUrl ? "none" : plan.pattern,
      patternColor: plan.patternColor,
      patternOpacity: plan.patternOpacity,
    },
    layers,
    metadata: {
      aiGenerated: true,
      aiModelUsed: imageModel ? `${reasoningModel} + ${imageModel}` : reasoningModel,
      updatedAt: new Date().toISOString(),
    },
  };
}

function getGeminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
}

export class GeminiOGProvider implements OGImageAIProvider {
  readonly id = "gemini";

  isConfigured(): boolean {
    return Boolean(getGeminiApiKey());
  }

  async generateDesign(input: AIGenerateRequest): Promise<AIGenerateResponse> {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return {
        success: false,
        code: "MISSING_CREDENTIALS",
        error:
          "GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to .env.local on the server to enable AI generation, or pick a template to customize in the editor.",
      };
    }

    const ai = new GoogleGenAI({ apiKey });
    const reasoningModel = process.env.GEMINI_REASONING_MODEL?.trim() || "gemini-2.5-flash";
    const configuredImageModel = process.env.GEMINI_IMAGE_MODEL?.trim() || "";

    // 1. Verify reasoning model availability
    try {
      const modelInfo = await ai.models.get({ model: reasoningModel });
      const actions = modelInfo.supportedActions ?? [];
      if (actions.length > 0 && !actions.includes("generateContent")) {
        return {
          success: false,
          code: "MODEL_UNSUPPORTED",
          error: `Configured reasoning model "${reasoningModel}" does not support generateContent.`,
        };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to verify reasoning model.";
      if (msg.toLowerCase().includes("429") || msg.toLowerCase().includes("quota")) {
        return {
          success: false,
          code: "RATE_LIMIT",
          error: "Gemini API rate limit or quota exceeded. Please retry shortly.",
        };
      }
      return {
        success: false,
        code: "PROVIDER_ERROR",
        error: `Could not verify Gemini reasoning model "${reasoningModel}": ${msg}`,
      };
    }

    // 2. Generate structured design plan via Gemini reasoning
    let plan: StructuredDesignPlan;
    try {
      const designPrompt = `You are an expert art director designing a 1200x630 Open Graph social share image.
Return ONLY valid JSON matching this schema:
{
  "layoutVariant": "left-split" | "centered" | "editorial" | "terminal-right",
  "backgroundMode": "gradient" | "solid",
  "backgroundColors": ["#hex1", "#hex2"],
  "gradientAngle": number (0-360),
  "pattern": "none" | "grid" | "dots" | "radial-glow" | "diagonal" | "circuit",
  "patternColor": "#hex",
  "patternOpacity": number (0.05-0.25),
  "accentColor": "#hex",
  "headlineColor": "#hex",
  "mutedColor": "#hex",
  "fontFamily": "Geist" | "Inter" | "Geist Mono" | "Space Grotesk" | "Plus Jakarta Sans" | "Playfair Display",
  "badgeText": "short uppercase eyebrow (max 28 chars)",
  "artworkPrompt": "detailed abstract/ambient 16:9 background artwork prompt matching the style and palette, strictly containing NO text, NO letters, NO words, NO logos",
  "svgArtwork": "valid standalone <svg xmlns='http://www.w3.org/2000/svg' width='1200' height='630' viewBox='0 0 1200 630'>...</svg> abstract vector artwork matching the style and palette with rich <defs> gradients, glowing radial orbs, flowing waves or geometric circuits on the right/background, leaving clean contrast on the left/center for text. Strictly NO <text>, <image>, or <script> tags.",
  "conceptSummary": "1-2 sentence explanation of the visual direction"
}

User brief:
- Project Title: ${input.title}
- Description: ${input.description || "None provided"}
- Website / Brand: ${input.brandName || "None provided"}
- Design Style: ${input.style}
- Preferred Color Palette: ${input.palette || "Deep navy with electric purple and cyan"}
- Additional Instructions: ${input.prompt || "Modern developer SaaS aesthetic with strong contrast"}`;

      const reasoningRes = await ai.models.generateContent({
        model: reasoningModel,
        contents: designPrompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      const rawText = (reasoningRes.text ?? "").trim();
      const cleanedJson = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      const parsed = JSON.parse(cleanedJson) as Partial<StructuredDesignPlan>;

      plan = {
        layoutVariant:
          parsed.layoutVariant &&
          ["left-split", "centered", "editorial", "terminal-right"].includes(parsed.layoutVariant)
            ? parsed.layoutVariant
            : "left-split",
        backgroundMode: parsed.backgroundMode === "solid" ? "solid" : "gradient",
        backgroundColors: [
          sanitizeHex(parsed.backgroundColors?.[0], "#0B1020"),
          sanitizeHex(parsed.backgroundColors?.[1], "#182338"),
        ],
        gradientAngle:
          typeof parsed.gradientAngle === "number" ? parsed.gradientAngle : 135,
        pattern:
          parsed.pattern && VALID_PATTERNS.includes(parsed.pattern)
            ? parsed.pattern
            : "grid",
        patternColor: sanitizeHex(parsed.patternColor, "#8B5CF6"),
        patternOpacity:
          typeof parsed.patternOpacity === "number"
            ? Math.max(0.04, Math.min(0.3, parsed.patternOpacity))
            : 0.12,
        accentColor: sanitizeHex(parsed.accentColor, "#22D3EE"),
        headlineColor: sanitizeHex(parsed.headlineColor, "#F8FAFC"),
        mutedColor: sanitizeHex(parsed.mutedColor, "#94A3B8"),
        fontFamily:
          parsed.fontFamily && VALID_FONTS.includes(parsed.fontFamily)
            ? parsed.fontFamily
            : "Space Grotesk",
        badgeText: (parsed.badgeText || input.brandName || input.style).slice(0, 32),
        artworkPrompt:
          parsed.artworkPrompt ||
          `Abstract ${input.style.toLowerCase()} technology background in ${input.palette || "deep obsidian, coral orange and emerald"}, clean smooth lighting, zero text, no letters.`,
        svgArtwork: parsed.svgArtwork,
        conceptSummary:
          parsed.conceptSummary ||
          `Generated a ${input.style.toLowerCase()} OG layout tailored to ${input.title}.`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to generate design plan.";
      if (msg.toLowerCase().includes("429") || msg.toLowerCase().includes("quota")) {
        return {
          success: false,
          code: "RATE_LIMIT",
          error: "Gemini API rate limit reached while generating layout instructions.",
        };
      }
      return {
        success: false,
        code: "PROVIDER_ERROR",
        error: `Design reasoning failed: ${msg}`,
      };
    }

    // 3. Optionally verify and invoke a real image-generation-capable model
    let artworkDataUrl: string | undefined;
    let artworkWarning: string | undefined;
    let verifiedImageModel: string | null = null;
    const svgFallbackDataUrl = sanitizeVectorSvg(plan.svgArtwork);

    const quotaCacheKey = `${apiKey.slice(-6)}:${configuredImageModel || "auto"}`;
    const cachedSkipUntil = RASTER_QUOTA_CACHE.get(quotaCacheKey) ?? 0;

    if (cachedSkipUntil > Date.now()) {
      artworkDataUrl = svgFallbackDataUrl;
      artworkWarning = svgFallbackDataUrl
        ? "Raster image generation requires a billed Gemini tier; created bespoke AI-authored SVG artwork + editable layers using Gemini reasoning."
        : "Raster image generation requires a billed Gemini tier; generated an editable gradient/vector OG layout using Gemini reasoning.";
    } else {
      let targetImageModel = configuredImageModel;

      // Auto-discover a verified image-capable model if GEMINI_IMAGE_MODEL is not explicitly set
      if (!targetImageModel) {
        try {
          const pager = await ai.models.list({ config: { pageSize: 50 } });
          const candidates: { name: string; actions: string[] }[] = [];
          for await (const m of pager) {
            if (m.name) {
              candidates.push({
                name: m.name.replace(/^models\//, ""),
                actions: m.supportedActions ?? [],
              });
            }
          }
          const preferredOrder = [
            "imagen-4.0-generate-001",
            "imagen-3.0-generate-002",
            "gemini-2.5-flash-image",
            "gemini-3.1-flash-image",
            "gemini-3-pro-image",
            "gemini-2.0-flash-preview-image-generation",
          ];
          const exact = preferredOrder.find((pref) =>
            candidates.some((c) => c.name === pref)
          );
          const fallbackImg = candidates.find(
            (c) =>
              c.name.toLowerCase().includes("imagen") ||
              c.name.toLowerCase().includes("-image")
          );
          targetImageModel = exact || fallbackImg?.name || "";
        } catch {
          targetImageModel = "";
        }
      }

      if (!targetImageModel) {
        artworkDataUrl = svgFallbackDataUrl;
        artworkWarning = svgFallbackDataUrl
          ? "No raster image model found on this key; created bespoke AI-authored SVG artwork + editable layers using Gemini reasoning."
          : "No image-generation model was configured or discovered on this API key; generated an editable vector/gradient OG layout using Gemini reasoning.";
      } else {
        try {
          const imgModelMeta = await ai.models.get({ model: targetImageModel });
          const supported = imgModelMeta.supportedActions ?? [];
          const isImagen = targetImageModel.toLowerCase().includes("imagen");
          const canPredict =
            supported.includes("predict") || supported.includes("generateImages");
          const canGenerateContent = supported.includes("generateContent");

          if (isImagen && (supported.length === 0 || canPredict)) {
            const imgRes = await ai.models.generateImages({
              model: targetImageModel,
              prompt: `${plan.artworkPrompt}. Wide 16:9 composition, dark subtle ambient backdrop suitable for foreground typography, strictly no text or letters.`,
              config: {
                numberOfImages: 1,
                aspectRatio: "16:9",
                outputMimeType: "image/png",
              },
            });
            const b64 = imgRes.generatedImages?.[0]?.image?.imageBytes;
            if (b64) {
              artworkDataUrl = `data:image/png;base64,${b64}`;
              verifiedImageModel = targetImageModel;
            } else {
              artworkDataUrl = svgFallbackDataUrl;
              artworkWarning = `Image model "${targetImageModel}" returned no image bytes; using AI-authored SVG/vector backdrop instead.`;
            }
          } else if (
            !isImagen &&
            (supported.length === 0 || canGenerateContent) &&
            targetImageModel.toLowerCase().includes("image")
          ) {
            const imgRes = await ai.models.generateContent({
              model: targetImageModel,
              contents: `${plan.artworkPrompt}. Wide 16:9 composition, strictly no text, no letters, no watermarks.`,
              config: {
                responseModalities: ["IMAGE"],
              },
            });
            const parts = imgRes.candidates?.[0]?.content?.parts ?? [];
            const imagePart = parts.find((p) => p.inlineData?.data);
            if (imagePart?.inlineData?.data) {
              const mime = imagePart.inlineData.mimeType || "image/png";
              artworkDataUrl = `data:${mime};base64,${imagePart.inlineData.data}`;
              verifiedImageModel = targetImageModel;
            } else {
              artworkDataUrl = svgFallbackDataUrl;
              artworkWarning = `Model "${targetImageModel}" did not return an inline image; using AI-authored SVG/vector backdrop instead.`;
            }
          } else {
            artworkDataUrl = svgFallbackDataUrl;
            artworkWarning = `Model "${targetImageModel}" was verified as not supporting image output; using AI-authored SVG/vector backdrop instead.`;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Image generation call failed.";
          const isFreeTierLimitZero =
            msg.includes("limit: 0") ||
            msg.includes("RESOURCE_EXHAUSTED") ||
            msg.includes("429");

          if (isFreeTierLimitZero) {
            RASTER_QUOTA_CACHE.set(quotaCacheKey, Date.now() + 5 * 60 * 1000);
            artworkDataUrl = svgFallbackDataUrl;
            artworkWarning = svgFallbackDataUrl
              ? `Raster image model "${targetImageModel}" has zero free-tier quota on this API key; generated bespoke AI-authored SVG artwork via ${reasoningModel} instead.`
              : `Raster image model "${targetImageModel}" has zero free-tier quota on this API key; generated an editable gradient/vector OG layout via ${reasoningModel}.`;
          } else {
            artworkDataUrl = svgFallbackDataUrl;
            artworkWarning = `Image generation via "${targetImageModel}" was unavailable; returning editable AI-composed OG design instead.`;
          }
        }
      }
    }

    const doc = buildDocumentFromPlan(
      input,
      plan,
      artworkDataUrl,
      reasoningModel,
      verifiedImageModel
    );

    return {
      success: true,
      document: doc,
      conceptSummary: plan.conceptSummary,
      reasoningModel,
      imageModel: verifiedImageModel,
      artworkGenerated: Boolean(artworkDataUrl),
      warning: artworkWarning,
    };
  }
}
