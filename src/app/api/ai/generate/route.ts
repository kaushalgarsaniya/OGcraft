import { NextRequest, NextResponse } from "next/server";
import type { AIDesignStyle, AIGenerateRequest } from "@/types/og";
import { checkRateLimit } from "@/lib/rate-limit";
import { GeminiOGProvider } from "@/lib/ai/gemini-provider";

const VALID_STYLES: AIDesignStyle[] = [
  "Minimal",
  "Futuristic",
  "Modern",
  "Abstract",
  "Corporate",
  "Gradient",
  "3D",
  "Developer-focused",
  "Editorial",
];

const MAX_LOGO_DATA_URL_LENGTH = 2 * 1024 * 1024; // ~1.5MB image data URL cap

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local-client";

  const rate = checkRateLimit(`ai:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        code: "RATE_LIMIT",
        error: `Too many generation requests. Please wait ${rate.retryAfterSec}s before trying again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  let body: Partial<AIGenerateRequest>;
  try {
    body = (await req.json()) as Partial<AIGenerateRequest>;
  } catch {
    return NextResponse.json(
      { success: false, code: "INVALID_INPUT", error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const brandName = typeof body.brandName === "string" ? body.brandName.trim() : "";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const palette = typeof body.palette === "string" ? body.palette.trim() : "";
  const style =
    body.style && VALID_STYLES.includes(body.style) ? body.style : "Modern";
  const logoDataUrl =
    typeof body.logoDataUrl === "string" ? body.logoDataUrl.trim() : undefined;

  if (!title && !prompt) {
    return NextResponse.json(
      {
        success: false,
        code: "INVALID_INPUT",
        error: "Please provide at least a project title or a design prompt.",
      },
      { status: 400 }
    );
  }

  if (title.length > 140 || description.length > 350 || prompt.length > 1000) {
    return NextResponse.json(
      {
        success: false,
        code: "INVALID_INPUT",
        error: "Input exceeds maximum allowed character lengths.",
      },
      { status: 400 }
    );
  }

  if (logoDataUrl) {
    if (logoDataUrl.length > MAX_LOGO_DATA_URL_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_INPUT",
          error: "Uploaded logo exceeds the 1.5MB size limit.",
        },
        { status: 400 }
      );
    }
    if (!/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(logoDataUrl)) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_INPUT",
          error: "Unsupported logo format. Please upload PNG, JPEG, WEBP, or SVG.",
        },
        { status: 400 }
      );
    }
  }

  const provider = new GeminiOGProvider();
  if (!provider.isConfigured()) {
    return NextResponse.json(
      {
        success: false,
        code: "MISSING_CREDENTIALS",
        error:
          "AI generation requires GEMINI_API_KEY in your server environment (.env.local). Template-based creation and the full Visual Editor remain completely available.",
      },
      { status: 503 }
    );
  }

  const result = await provider.generateDesign({
    title: title || "New Project",
    description,
    brandName,
    prompt,
    style,
    palette,
    logoDataUrl,
  });

  if (!result.success) {
    const status =
      result.code === "RATE_LIMIT"
        ? 429
        : result.code === "MISSING_CREDENTIALS"
          ? 503
          : result.code === "INVALID_INPUT"
            ? 400
            : 502;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 200 });
}
