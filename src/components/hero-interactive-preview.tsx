"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATES, cloneDocument } from "@/lib/templates";
import { OGDocumentRenderer } from "@/components/og-document-renderer";
import { saveActiveDocument } from "@/lib/storage";
import { exportDocumentBlob } from "@/lib/render-canvas";
import { ArrowUpRight, Download, Sliders } from "lucide-react";

const HERO_PRESETS = [
  {
    id: "saas-product-showcase",
    label: "SaaS",
    hotspotTitle: "PulseCloud Card",
    hotspotDesc: "Clean product showcase with floating telemetry frame & crisp typography.",
  },
  {
    id: "ai-project-neural",
    label: "AI Studio",
    hotspotTitle: "SynthMind Neural",
    hotspotDesc: "Futuristic AI workflow design with circuit grid & radial highlights.",
  },
  {
    id: "dev-portfolio-split",
    label: "Portfolio",
    hotspotTitle: "Developer Split",
    hotspotDesc: "Editorial split-panel portfolio card built for software engineers.",
  },
  {
    id: "github-repo-card",
    label: "GitHub",
    hotspotTitle: "Open Source Repo",
    hotspotDesc: "Code-window repository preview with stars & TypeScript badges.",
  },
];

function buildSculptedClipPath(w: number, h: number): string | undefined {
  if (w < 768 || h < 220) return undefined;
  const r = 28;
  const tx = Math.round(w * 0.38);
  const nw = 24;
  const f = 18;
  const ry = h - 76;
  const nh = 22;

  return [
    `M ${r} 0`,
    // Top-center notch
    `L ${tx - nw - f} 0`,
    `A ${f} ${f} 0 0 1 ${tx - nw} ${f}`,
    `L ${tx - nw} 20`,
    `A ${nw} ${nw} 0 0 0 ${tx + nw} 20`,
    `L ${tx + nw} ${f}`,
    `A ${f} ${f} 0 0 1 ${tx + nw + f} 0`,
    // Top-right corner
    `L ${w - r} 0`,
    `A ${r} ${r} 0 0 1 ${w} ${r}`,
    // Right-lower notch
    `L ${w} ${ry - nh - f}`,
    `A ${f} ${f} 0 0 1 ${w - f} ${ry - nh}`,
    `L ${w - nh} ${ry - nh}`,
    `A ${nh} ${nh} 0 0 0 ${w - nh} ${ry + nh}`,
    `L ${w - f} ${ry + nh}`,
    `A ${f} ${f} 0 0 1 ${w} ${ry + nh + f}`,
    // Bottom-right & bottom-left corners
    `L ${w} ${h - r}`,
    `A ${r} ${r} 0 0 1 ${w - r} ${h}`,
    `L ${r} ${h}`,
    `A ${r} ${r} 0 0 1 0 ${h - r}`,
    // Left-lower notch
    `L 0 ${ry + nh + f}`,
    `A ${f} ${f} 0 0 1 ${f} ${ry + nh}`,
    `L ${nh} ${ry + nh}`,
    `A ${nh} ${nh} 0 0 0 ${nh} ${ry - nh}`,
    `L ${f} ${ry - nh}`,
    `A ${f} ${f} 0 0 1 0 ${ry - nh - f}`,
    // Top-left corner & close
    `L 0 ${r}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    "Z",
  ].join(" ");
}

export function HeroInteractivePreview() {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const [presetId, setPresetId] = useState(HERO_PRESETS[0].id);
  const [customTitle, setCustomTitle] = useState("Ship faster with zero-config observability.");
  const [customBrand, setCustomBrand] = useState("pulsecloud.io");
  const [exporting, setExporting] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      setStageSize({ w: el.clientWidth, h: el.clientHeight });
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const clipPath = useMemo(
    () => buildSculptedClipPath(stageSize.w, stageSize.h),
    [stageSize.w, stageSize.h]
  );

  const activePreset = HERO_PRESETS.find((p) => p.id === presetId) ?? HERO_PRESETS[0];

  const previewDoc = useMemo(() => {
    const tpl = TEMPLATES.find((t) => t.id === presetId) ?? TEMPLATES[0];
    const cloned = cloneDocument(tpl.document);
    let updatedTitle = false;
    cloned.layers = cloned.layers.map((layer) => {
      if (layer.type === "text") {
        if (!updatedTitle && layer.fontSize >= 44) {
          updatedTitle = true;
          return { ...layer, content: customTitle || layer.content };
        }
        if (
          layer.id.includes("brand") ||
          layer.id.includes("url") ||
          layer.id.includes("cta") ||
          layer.id.includes("slug") ||
          layer.id.includes("site") ||
          layer.id.includes("handle") ||
          layer.id.includes("footer")
        ) {
          return { ...layer, content: customBrand || layer.content };
        }
      }
      return layer;
    });
    cloned.title = customTitle || tpl.name;
    return cloned;
  }, [presetId, customTitle, customBrand]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 3.5).toFixed(2)),
      ry: Number((nx * 4.5).toFixed(2)),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  const handleOpenInEditor = () => {
    saveActiveDocument(previewDoc);
    router.push("/editor");
  };

  const handleQuickDownload = async () => {
    setExporting(true);
    try {
      const blob = await exportDocumentBlob(previewDoc, "png");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ogcraft-preview-1200x630.png";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Outer Drop Shadow Wrapper that Respects the True Cutout Contour */}
      <div className="drop-shadow-[0_24px_48px_rgba(22,56,68,0.22)] dark:drop-shadow-[0_24px_48px_rgba(0,0,0,0.65)]">
        {/* True Clipped Sculpted Architectural Stage (White in Dark Theme, Deep Aegean Petrol in Light Theme) */}
        <div
          ref={stageRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative overflow-hidden rounded-[28px] bg-[#163844] transition-colors duration-200 dark:bg-white"
          style={{
            perspective: "1400px",
            clipPath: clipPath ? `path("${clipPath}")` : undefined,
          }}
        >
          {/* Subtle Architectural Square Grid Texture Inside Stage (Light lines on Dark / Dark lines on White) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-10 dark:hidden"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-100 dark:block"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />

          {/* Inner Content Stage */}
          <div className="relative z-10 grid grid-cols-1 items-center gap-6 px-4 py-7 sm:px-8 sm:py-10 md:px-16 md:py-12 lg:grid-cols-12">
            {/* Frosted Hotspot Card (Left on Desktop, Below on Mobile) */}
            <div className="order-2 flex flex-col items-start gap-3 lg:order-1 lg:col-span-4">
              <div className="hidden lg:flex items-center gap-2 self-end pr-2">
                <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/30 backdrop-blur-sm dark:bg-black/15">
                  <span className="h-2.5 w-2.5 rounded-full bg-white shadow dark:bg-[#163844]" />
                </span>
              </div>

              <div className="w-full rounded-2xl border border-white/25 bg-white/10 p-4 text-white shadow-xl backdrop-blur-md dark:border-black/12 dark:bg-black/5 dark:text-[#111111] dark:shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold tracking-tight">
                    {activePreset.hotspotTitle}
                  </h2>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] dark:bg-black/10 dark:text-[#111111]">
                    1200×630
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85 dark:text-zinc-600">
                  {activePreset.hotspotDesc}
                </p>

                <button
                  type="button"
                  onClick={handleOpenInEditor}
                  className="group mt-3.5 inline-flex w-full items-center justify-between rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#163844] shadow-sm transition-transform duration-200 hover:scale-102 dark:bg-[#163844] dark:text-white"
                >
                  <span>View &amp; edit</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#163844] text-white transition-transform duration-200 group-hover:translate-x-0.5 dark:bg-white dark:text-[#163844]">
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </button>
              </div>
            </div>

            {/* Tilted Live OG Canvas Preview */}
            <div className="order-1 lg:order-2 lg:col-span-8">
              <div
                className="overflow-hidden rounded-2xl border border-white/25 bg-[#0B1020] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] dark:border-black/10 dark:shadow-[0_20px_50px_-15px_rgba(15,23,42,0.28)]"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: tilt.active
                    ? "transform 120ms ease-out"
                    : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                  transformStyle: "preserve-3d",
                }}
              >
                <ResponsiveOGBox doc={previewDoc} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Architectural Quick-Edit Bar Under the Frame */}
      <div className="rounded-2xl border border-border-main bg-(--bg-secondary)/95 p-3.5 shadow-[0_12px_36px_-22px_rgba(15,23,42,0.16)] backdrop-blur-md sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {HERO_PRESETS.map((p) => {
              const active = presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetId(p.id);
                    const tpl = TEMPLATES.find((t) => t.id === p.id);
                    if (tpl) {
                      const mainHeading = tpl.document.layers.find(
                        (l) => l.type === "text" && l.fontSize >= 44
                      );
                      if (mainHeading && mainHeading.type === "text") {
                        setCustomTitle(mainHeading.content.replace(/\n/g, " "));
                      }
                    }
                  }}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 ${
                    active
                      ? "bg-[#D9551E] text-white shadow-sm"
                      : "bg-bg-elevated text-text-muted hover:text-text-main"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-(--text-subtle)">
            Live 1200 × 630 Preview • Edit text below
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              aria-label="Live Headline"
              placeholder="Your project headline..."
              className="w-full rounded-xl border border-border-main bg-bg-primary px-3.5 py-2 text-xs text-text-main outline-none transition-colors focus:border-[#D9551E]"
            />
          </div>
          <div className="sm:col-span-3">
            <input
              type="text"
              value={customBrand}
              onChange={(e) => setCustomBrand(e.target.value)}
              aria-label="Brand or URL"
              placeholder="yourapp.dev"
              className="w-full rounded-xl border border-border-main bg-bg-primary px-3.5 py-2 font-mono text-xs text-text-main outline-none transition-colors focus:border-[#D9551E]"
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-4">
            <button
              type="button"
              onClick={handleOpenInEditor}
              className="inline-flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-text-main px-3.5 py-2 text-xs font-semibold text-bg-primary transition-colors hover:bg-[#D9551E] hover:text-white"
            >
              <Sliders className="h-3.5 w-3.5 shrink-0" />
              <span>Customize</span>
            </button>
            <button
              type="button"
              onClick={handleQuickDownload}
              disabled={exporting}
              title="Download PNG (1200x630)"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-(--border-strong) bg-bg-primary px-3.5 py-2 text-xs font-semibold text-text-main transition-colors hover:border-[#D9551E] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-[#D9551E]" />
              <span>{exporting ? "..." : "PNG"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResponsiveOGBox({ doc }: { doc: ReturnType<typeof cloneDocument> }) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(0.48);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / doc.width);
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [doc.width]);

  return (
    <div ref={containerRef} className="w-full" style={{ height: `${doc.height * scale}px` }}>
      <OGDocumentRenderer document={doc} scale={scale} />
    </div>
  );
}
