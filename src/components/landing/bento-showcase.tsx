"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SpotlightCard } from "@/components/motion/reveal";
import { TEMPLATES } from "@/lib/templates";
import { OGDocumentRenderer } from "@/components/og-document-renderer";
import type { OGDocument } from "@/types/og";
import {
  Sparkles,
  Layers,
  Code2,
  Share2,
  Eye,
  EyeOff,
  Check,
  Copy,
  ArrowUpRight,
  Wand2,
} from "lucide-react";

const SAMPLE_PROMPTS = [
  {
    prompt:
      "Create a futuristic OG card for my AI workflow engine with dark obsidian and terracotta glow.",
    layout: "neural-split",
    palette: ["#141312", "#D9551E", "#5691BE"],
    font: "Space Grotesk + Geist Mono",
  },
  {
    prompt:
      "Minimalist engineering blog post card for a deep dive into distributed edge caching.",
    layout: "editorial-top-bar",
    palette: ["#0F172A", "#38BDF8", "#F8FAFC"],
    font: "Plus Jakarta Sans",
  },
  {
    prompt:
      "Open-source TypeScript router repository preview with install snippet and MIT badge.",
    layout: "github-code-window",
    palette: ["#0D1117", "#10B981", "#E6EDF3"],
    font: "Geist + Geist Mono",
  },
];

export function BentoShowcase() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <AIPromptBentoCard />
      <InteractiveLayersBentoCard />
      <SocialMorphBentoCard />
      <MetaTerminalBentoCard />
    </div>
  );
}

function AIPromptBentoCard() {
  const [promptIdx, setPromptIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const active = SAMPLE_PROMPTS[promptIdx];

  useEffect(() => {
    const full = active.prompt;
    if (charCount < full.length) {
      const t = setTimeout(() => setCharCount((c) => c + 2), 28);
      return () => clearTimeout(t);
    }
    const pause = setTimeout(() => {
      setCharCount(0);
      setPromptIdx((i) => (i + 1) % SAMPLE_PROMPTS.length);
    }, 2800);
    return () => clearTimeout(pause);
  }, [active.prompt, charCount]);

  return (
    <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-elevated px-3 py-1 font-mono text-[11px] font-semibold text-[#D9551E]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Art Direction
          </span>
          <span className="font-mono text-[11px] text-(--text-subtle)">
            Gemini Reasoning + Canvas
          </span>
        </div>

        <h3 className="mt-4 text-2xl font-bold tracking-tight text-text-main">
          Prompt to Editable Blueprint — Zero Garbled Text
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-muted">
          Gemini interprets your brief into structured composition, palette, and vector/raster
          artwork, while our Canvas/SVG engine renders every word and logo sharply.
        </p>

        {/* Animated Typing Prompt Terminal */}
        <div className="mt-5 rounded-2xl bg-[#163844] p-4 text-white dark:border dark:border-white/10">
          <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="flex items-center gap-1.5 text-[#F97316]">
              <Wand2 className="h-3.5 w-3.5" />
              prompt.input
            </span>
            <span>
              {promptIdx + 1} / {SAMPLE_PROMPTS.length}
            </span>
          </div>
          <p className="min-h-18 font-mono text-xs leading-relaxed text-zinc-100 sm:min-h-14 sm:text-sm">
            &quot;{active.prompt.slice(0, charCount)}
            <span className="inline-block h-4 w-1.5 translate-y-0.5 bg-[#D9551E] animate-pulse" />
            &quot;
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white/5 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">Layout</div>
              <div className="mt-0.5 font-mono text-xs text-[#FB923C]">{active.layout}</div>
            </div>
            <div className="rounded-xl bg-white/5 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">Typography</div>
              <div className="mt-0.5 truncate font-mono text-xs text-zinc-200">{active.font}</div>
            </div>
            <div className="rounded-xl bg-white/5 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">Palette</div>
              <div className="mt-1 flex items-center gap-1.5">
                {active.palette.map((hex) => (
                  <span
                    key={hex}
                    className="h-4 w-4 rounded-full ring-1 ring-white/25"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-2">
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9551E] hover:underline"
        >
          <span>Try AI Studio</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </SpotlightCard>
  );
}

function InteractiveLayersBentoCard() {
  const [layers, setLayers] = useState([
    { id: "bg", label: "Radial Glow + Circuit Grid", type: "BACKGROUND", visible: true },
    { id: "badge", label: "✦ AUTONOMOUS AGENT ENGINE", type: "TEXT PILL", visible: true },
    { id: "title", label: "SynthMind Studio Headline", type: "TEXT", visible: true },
    { id: "icon", label: "CPU Vector Core", type: "ICON", visible: true },
  ]);

  const toggle = (id: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l))
    );
  };

  return (
    <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-elevated px-3 py-1 font-mono text-[11px] font-semibold text-text-main">
          <Layers className="h-3.5 w-3.5 text-[#D9551E]" />
          Visual Layer Engine
        </span>
        <h3 className="mt-4 text-2xl font-bold tracking-tight text-text-main">
          Full Three-Panel Control
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Drag, snap, resize, reorder, lock, and undo up to 40 steps on a crisp 1200×630 canvas.
        </p>

        <div className="mt-5 space-y-2 rounded-2xl bg-[#163844] p-3 dark:border dark:border-white/10">
          {layers.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => toggle(layer.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all duration-200 ${
                layer.visible
                  ? "bg-white/10 text-zinc-100 hover:bg-white/15"
                  : "bg-white/5 text-zinc-500 opacity-60"
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="truncate text-xs font-medium">{layer.label}</div>
                <div className="font-mono text-[10px] text-[#FB923C]">{layer.type}</div>
              </div>
              {layer.visible ? (
                <Eye className="h-3.5 w-3.5 shrink-0 text-[#FB923C]" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 pt-2">
        <Link
          href="/editor"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9551E] hover:underline"
        >
          <span>Launch Visual Editor</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </SpotlightCard>
  );
}

function SocialMorphBentoCard() {
  const [platform, setPlatform] = useState<"x" | "linkedin" | "discord">("x");
  const sampleDoc = TEMPLATES[1].document;

  return (
    <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-elevated px-3 py-1 font-mono text-[11px] font-semibold text-text-main">
            <Share2 className="h-3.5 w-3.5 text-[#D9551E]" />
            Social Mockups
          </span>
          <div className="inline-flex rounded-full border border-border-main bg-bg-elevated p-0.5">
            {(["x", "linkedin", "discord"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                  platform === p
                    ? "bg-[#D9551E] text-white"
                    : "text-text-muted hover:text-text-main"
                }`}
              >
                {p === "x" ? "X" : p}
              </button>
            ))}
          </div>
        </div>

        <h3 className="mt-4 text-2xl font-bold tracking-tight text-text-main">
          Preview Every Share Card
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Verify crops and contrast across X, LinkedIn, Facebook, and Discord before exporting.
        </p>

        <div
          className={`mt-5 overflow-hidden rounded-2xl border p-3 transition-all duration-300 ${
            platform === "x"
              ? "border-[#2F3336] bg-black text-white"
              : platform === "linkedin"
                ? "border-[#38434F] bg-[#1B1F23] text-slate-100"
                : "border-l-4 border-[#D9551E] border-t-white/10 border-r-white/10 border-b-white/10 bg-[#2B2D31] text-slate-100"
          }`}
        >
          <div className="mb-2 flex items-center justify-between text-[11px] opacity-75">
            <span className="font-semibold">
              {platform === "x"
                ? "@pulsecloud"
                : platform === "linkedin"
                  ? "PulseCloud • 1h"
                  : "pulsecloud.io"}
            </span>
            <span className="font-mono text-[10px]">Mockup</span>
          </div>
          <div className="overflow-hidden rounded-lg border border-white/10">
            <ResponsiveMiniPreview document={sampleDoc} />
          </div>
          <div className="mt-2 truncate text-xs font-semibold">
            PulseCloud — Zero-Config Observability
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}

function MetaTerminalBentoCard() {
  const [tab, setTab] = useState<"nextjs" | "html">("nextjs");
  const [copied, setCopied] = useState(false);

  const snippet =
    tab === "nextjs"
      ? `export const metadata: Metadata = {\n  openGraph: {\n    title: "PulseCloud — Observability",\n    images: [{ url: "/og-image.png", width: 1200, height: 630 }],\n  },\n  twitter: { card: "summary_large_image" },\n};`
      : `<meta property="og:title" content="PulseCloud — Observability" />\n<meta property="og:image" content="https://pulsecloud.io/og.png" />\n<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />\n<meta name="twitter:card" content="summary_large_image" />`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-elevated px-3 py-1 font-mono text-[11px] font-semibold text-text-main">
            <Code2 className="h-3.5 w-3.5 text-[#D9551E]" />
            Developer Metadata Engine
          </span>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-border-main bg-bg-elevated p-0.5">
              <button
                type="button"
                onClick={() => setTab("nextjs")}
                className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                  tab === "nextjs"
                    ? "bg-[#D9551E] text-white"
                    : "text-text-muted"
                }`}
              >
                Next.js
              </button>
              <button
                type="button"
                onClick={() => setTab("html")}
                className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                  tab === "html"
                    ? "bg-[#D9551E] text-white"
                    : "text-text-muted"
                }`}
              >
                HTML
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-primary px-3 py-1 text-[11px] font-medium text-text-main hover:border-[#D9551E]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-[#D9551E]" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <h3 className="mt-4 text-2xl font-bold tracking-tight text-text-main">
          Ship-Ready Meta Tags in One Click
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Generate properly escaped Open Graph, Twitter/X, Next.js App Router, and React Helmet
          snippets bound to your actual domain and image URL.
        </p>

        <pre className="mt-5 overflow-x-auto rounded-2xl bg-[#163844] p-4 font-mono text-xs leading-relaxed text-zinc-100 dark:border dark:border-white/10">
          <code>{snippet}</code>
        </pre>
      </div>

      <div className="mt-5 pt-2">
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9551E] hover:underline"
        >
          <span>Open Metadata Generator</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </SpotlightCard>
  );
}

function ResponsiveMiniPreview({ document: doc }: { document: OGDocument }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setScale(el.clientWidth / doc.width);
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [doc.width]);

  return (
    <div ref={ref} className="w-full" style={{ height: `${doc.height * scale}px` }}>
      <OGDocumentRenderer document={doc} scale={scale} />
    </div>
  );
}
