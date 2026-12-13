"use client";

import React, { useState } from "react";
import type {
  BackgroundPattern,
  IconKind,
  OGBackground,
  OGDocument,
  OGLayer,
  ShapeKind,
} from "@/types/og";
import { TEMPLATES, cloneDocument } from "@/lib/templates";
import { ICON_DEFS, ICON_KEYS } from "@/lib/icons";
import { AIPanel } from "@/components/editor/ai-panel";
import {
  LayoutTemplate,
  Sparkles,
  Palette,
  Type,
  Shapes,
  Upload,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Image as ImageIcon,
} from "lucide-react";

export type LeftTab =
  | "templates"
  | "ai"
  | "backgrounds"
  | "text"
  | "elements"
  | "uploads"
  | "layers";

interface LeftSidebarProps {
  document: OGDocument;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onReplaceDocument: (doc: OGDocument) => void;
  onUpdateBackground: (patch: Partial<OGBackground>) => void;
  onAddLayer: (layer: OGLayer) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
}

const SOLID_SWATCHES = [
  "#07080D",
  "#121A2B",
  "#0F172A",
  "#090D16",
  "#1E1B4B",
  "#06121A",
  "#F8FAFC",
  "#FFFFFF",
];

const GRADIENT_PRESETS: { name: string; stops: [string, string]; angle: number }[] = [
  { name: "Deep Space", stops: ["#07080D", "#1E163B"], angle: 135 },
  { name: "Violet Pulse", stops: ["#120E29", "#3B1D7A"], angle: 130 },
  { name: "Cyber Cyan", stops: ["#081423", "#0C3547"], angle: 140 },
  { name: "Emerald Ops", stops: ["#061412", "#0F2F29"], angle: 135 },
  { name: "Sunset Dev", stops: ["#1F1024", "#4A1942"], angle: 145 },
  { name: "Paper Light", stops: ["#F8FAFC", "#E0E7FF"], angle: 135 },
];

const PATTERNS: { value: BackgroundPattern; label: string }[] = [
  { value: "none", label: "None" },
  { value: "grid", label: "Grid" },
  { value: "dots", label: "Dots" },
  { value: "radial-glow", label: "Radial Glow" },
  { value: "diagonal", label: "Diagonal" },
  { value: "circuit", label: "Circuit" },
];

let layerCounter = 0;
function makeLayerId(prefix: string): string {
  layerCounter += 1;
  return `${prefix}-${Date.now()}-${layerCounter}`;
}

function safeHex(val: string | undefined, fallback = "#07080D"): string {
  if (!val) return fallback;
  const t = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(t) ? t : fallback;
}

export function LeftSidebar({
  document: doc,
  selectedLayerId,
  onSelectLayer,
  onReplaceDocument,
  onUpdateBackground,
  onAddLayer,
  onMoveLayer,
  onToggleVisibility,
  onToggleLock,
  onDuplicateLayer,
  onDeleteLayer,
}: LeftSidebarProps) {
  const [tab, setTab] = useState<LeftTab>("templates");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedAssets, setUploadedAssets] = useState<{ name: string; src: string }[]>([]);

  const tabs: { id: LeftTab; label: string; icon: React.ReactNode }[] = [
    { id: "templates", label: "Templates", icon: <LayoutTemplate className="h-4 w-4" /> },
    { id: "ai", label: "AI", icon: <Sparkles className="h-4 w-4" /> },
    { id: "backgrounds", label: "Bg", icon: <Palette className="h-4 w-4" /> },
    { id: "text", label: "Text", icon: <Type className="h-4 w-4" /> },
    { id: "elements", label: "Elements", icon: <Shapes className="h-4 w-4" /> },
    { id: "uploads", label: "Uploads", icon: <Upload className="h-4 w-4" /> },
    { id: "layers", label: "Layers", icon: <Layers className="h-4 w-4" /> },
  ];

  const handleAddText = (preset: "heading" | "subheading" | "mono" | "pill") => {
    const id = makeLayerId("txt");
    const baseShadow = {
      enabled: false,
      color: "rgba(0,0,0,0.45)",
      blur: 20,
      offsetX: 0,
      offsetY: 10,
    };

    if (preset === "heading") {
      onAddLayer({
        id,
        name: "Heading",
        type: "text",
        visible: true,
        locked: false,
        x: 80,
        y: 180,
        width: 720,
        height: 140,
        rotation: 0,
        opacity: 1,
        content: "Build Better Developer Experiences",
        fontFamily: "Geist",
        fontSize: 56,
        fontWeight: 800,
        color: "#F8FAFC",
        textAlign: "left",
        letterSpacing: -1.4,
        lineHeight: 1.12,
        shadow: baseShadow,
      });
    } else if (preset === "subheading") {
      onAddLayer({
        id,
        name: "Subheading",
        type: "text",
        visible: true,
        locked: false,
        x: 80,
        y: 340,
        width: 660,
        height: 90,
        rotation: 0,
        opacity: 1,
        content: "Fast, reliable tools designed for modern product teams.",
        fontFamily: "Inter",
        fontSize: 24,
        fontWeight: 400,
        color: "#94A3B8",
        textAlign: "left",
        letterSpacing: 0,
        lineHeight: 1.4,
        shadow: baseShadow,
      });
    } else if (preset === "mono") {
      onAddLayer({
        id,
        name: "Mono Label",
        type: "text",
        visible: true,
        locked: false,
        x: 80,
        y: 90,
        width: 360,
        height: 36,
        rotation: 0,
        opacity: 1,
        content: "RELEASE V2.0 • OPEN SOURCE",
        fontFamily: "Geist Mono",
        fontSize: 16,
        fontWeight: 600,
        color: "#10B981",
        textAlign: "left",
        letterSpacing: 1.4,
        lineHeight: 1.2,
        shadow: baseShadow,
      });
    } else {
      onAddLayer({
        id,
        name: "Badge Pill",
        type: "text",
        visible: true,
        locked: false,
        x: 80,
        y: 480,
        width: 240,
        height: 44,
        rotation: 0,
        opacity: 1,
        content: "NEW FEATURE",
        fontFamily: "Geist Mono",
        fontSize: 15,
        fontWeight: 700,
        color: "#FFFFFF",
        textAlign: "center",
        letterSpacing: 1.2,
        lineHeight: 1.2,
        backgroundColor: "#D9551E",
        paddingX: 18,
        paddingY: 10,
        borderRadius: 999,
        shadow: baseShadow,
      });
    }
  };

  const handleAddShape = (kind: ShapeKind) => {
    const id = makeLayerId("shp");
    onAddLayer({
      id,
      name: kind === "code-window" ? "Code Window" : `Shape (${kind})`,
      type: "shape",
      shapeKind: kind,
      visible: true,
      locked: false,
      x: 420,
      y: 160,
      width: kind === "line" ? 400 : kind === "circle" ? 180 : 360,
      height: kind === "line" ? 4 : kind === "circle" ? 180 : kind === "pill" ? 56 : 240,
      rotation: 0,
      opacity: 1,
      fill: kind === "line" ? "#D9551E" : "#182338",
      strokeColor: kind === "line" ? "transparent" : "#334563",
      strokeWidth: kind === "line" ? 0 : 2,
      borderRadius: kind === "rectangle" || kind === "code-window" ? 18 : 999,
      shadow: {
        enabled: kind !== "line",
        color: "rgba(0,0,0,0.45)",
        blur: 24,
        offsetX: 0,
        offsetY: 12,
      },
    });
  };

  const handleAddIcon = (iconName: IconKind) => {
    onAddLayer({
      id: makeLayerId("icn"),
      name: `${ICON_DEFS[iconName].label} Icon`,
      type: "icon",
      iconName,
      visible: true,
      locked: false,
      x: 540,
      y: 250,
      width: 72,
      height: 72,
      rotation: 0,
      opacity: 1,
      color: "#10B981",
      backgroundColor: "rgba(34, 211, 238, 0.14)",
      borderRadius: 16,
      borderColor: "rgba(34, 211, 238, 0.35)",
      borderWidth: 1,
      padding: 16,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setUploadError("File exceeds 4 MB limit.");
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(file.type)) {
      setUploadError("Only PNG, JPEG, WEBP, and SVG files are supported.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const src = reader.result;
        setUploadError(null);
        setUploadedAssets((prev) => [{ name: file.name, src }, ...prev]);
        onAddLayer({
          id: makeLayerId("img"),
          name: file.name.slice(0, 24),
          type: "image",
          visible: true,
          locked: false,
          x: 80,
          y: 80,
          width: 140,
          height: 140,
          rotation: 0,
          opacity: 1,
          src,
          fit: "contain",
          borderRadius: 16,
          borderColor: "transparent",
          borderWidth: 0,
          shadow: {
            enabled: false,
            color: "rgba(0,0,0,0.4)",
            blur: 20,
            offsetX: 0,
            offsetY: 10,
          },
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <aside className="flex h-full flex-col border-r border-border-main bg-bg-secondary">
      {/* Tab Rail */}
      <div className="grid grid-cols-4 border-b border-border-main bg-bg-primary sm:grid-cols-7 lg:grid-cols-4">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                active
                  ? "bg-bg-secondary text-[#10B981] shadow-[inset_0_-2px_0_#10B981]"
                  : "text-text-muted hover:text-text-main"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {tab === "templates" && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Switch Template
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onReplaceDocument(cloneDocument(tpl.document))}
                  className="flex items-start justify-between gap-2 rounded-xl border border-border-main bg-bg-card p-3 text-left transition-colors hover:border-[#D9551E]"
                >
                  <div>
                    <div className="text-sm font-semibold text-text-main">
                      {tpl.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-text-muted">
                      {tpl.category}
                    </div>
                  </div>
                  <span
                    className="mt-1 h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: tpl.accentColor }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === "ai" && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              AI Design Assistant
            </h2>
            <AIPanel
              compact
              onGenerated={(generatedDoc) => {
                onReplaceDocument(generatedDoc);
              }}
            />
          </div>
        )}

        {tab === "backgrounds" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Background Mode
              </h2>
              <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-border-main bg-bg-primary p-1">
                {(["solid", "gradient", "image"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateBackground({ mode })}
                    className={`rounded-lg py-1.5 text-xs font-medium capitalize transition-colors ${
                      doc.background.mode === mode
                        ? "bg-[#D9551E] text-white"
                        : "text-text-muted hover:text-text-main"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {doc.background.mode === "solid" && (
              <div className="space-y-3">
                <label className="block text-xs font-medium text-text-muted">
                  Solid Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={safeHex(doc.background.solidColor, "#07080D")}
                    onChange={(e) => onUpdateBackground({ solidColor: e.target.value })}
                    className="h-9 w-12 cursor-pointer rounded border border-border-main bg-transparent"
                  />
                  <input
                    type="text"
                    value={doc.background.solidColor}
                    onChange={(e) => onUpdateBackground({ solidColor: e.target.value })}
                    className="flex-1 rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                  />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {SOLID_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdateBackground({ solidColor: hex })}
                      aria-label={`Set background ${hex}`}
                      className="h-8 rounded-lg border border-(--border-strong)"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {doc.background.mode === "gradient" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-text-muted">Type</label>
                    <select
                      value={doc.background.gradient.kind}
                      onChange={(e) =>
                        onUpdateBackground({
                          gradient: {
                            ...doc.background.gradient,
                            kind: e.target.value as "linear" | "radial",
                          },
                        })
                      }
                      className="w-full rounded-lg border border-border-main bg-bg-primary px-2 py-1.5 text-xs text-text-main"
                    >
                      <option value="linear">Linear</option>
                      <option value="radial">Radial</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-text-muted">
                      Angle ({doc.background.gradient.angle}°)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={doc.background.gradient.angle}
                      onChange={(e) =>
                        onUpdateBackground({
                          gradient: {
                            ...doc.background.gradient,
                            angle: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full accent-[#D9551E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {doc.background.gradient.stops.slice(0, 2).map((stop, idx) => (
                    <div key={idx}>
                      <label className="mb-1 block text-xs text-text-muted">
                        Stop {idx + 1}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={safeHex(stop.color, "#07080D")}
                          onChange={(e) => {
                            const nextStops = [...doc.background.gradient.stops];
                            nextStops[idx] = { ...stop, color: e.target.value };
                            onUpdateBackground({
                              gradient: { ...doc.background.gradient, stops: nextStops },
                            });
                          }}
                          className="h-8 w-9 cursor-pointer rounded border border-border-main bg-transparent"
                        />
                        <input
                          type="text"
                          value={stop.color}
                          onChange={(e) => {
                            const nextStops = [...doc.background.gradient.stops];
                            nextStops[idx] = { ...stop, color: e.target.value };
                            onUpdateBackground({
                              gradient: { ...doc.background.gradient, stops: nextStops },
                            });
                          }}
                          className="w-full rounded border border-border-main bg-bg-primary px-2 py-1 font-mono text-[11px] text-text-main"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-text-muted">Presets</label>
                  <div className="grid grid-cols-2 gap-2">
                    {GRADIENT_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          onUpdateBackground({
                            mode: "gradient",
                            gradient: {
                              kind: "linear",
                              angle: preset.angle,
                              stops: [
                                { color: preset.stops[0], position: 0 },
                                { color: preset.stops[1], position: 100 },
                              ],
                            },
                          })
                        }
                        className="rounded-lg border border-border-main p-2 text-left text-[11px] font-medium text-white"
                        style={{
                          backgroundImage: `linear-gradient(${preset.angle}deg, ${preset.stops[0]}, ${preset.stops[1]})`,
                        }}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {doc.background.mode === "image" && (
              <div className="space-y-3">
                {!doc.background.imageSrc ? (
                  <p className="rounded-xl border border-dashed border-(--border-strong) p-3 text-xs text-text-muted">
                    No background image set. Upload an image in the Uploads tab and choose &quot;Set
                    as Background&quot;.
                  </p>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-xs text-text-muted">
                        Overlay Dimming ({Math.round(doc.background.overlayOpacity * 100)}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={0.9}
                        step={0.05}
                        value={doc.background.overlayOpacity}
                        onChange={(e) =>
                          onUpdateBackground({ overlayOpacity: Number(e.target.value) })
                        }
                        className="w-full accent-[#D9551E]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-text-muted">
                        Image Fit
                      </label>
                      <select
                        value={doc.background.imageFit}
                        onChange={(e) =>
                          onUpdateBackground({
                            imageFit: e.target.value as "cover" | "contain" | "fill",
                          })
                        }
                        className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs text-text-main"
                      >
                        <option value="cover">Cover</option>
                        <option value="contain">Contain</option>
                        <option value="fill">Stretch</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Pattern Overlay Controls */}
            <div className="space-y-3 border-t border-border-main pt-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted">
                Pattern Overlay
              </label>
              <select
                value={doc.background.pattern}
                onChange={(e) =>
                  onUpdateBackground({ pattern: e.target.value as BackgroundPattern })
                }
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs text-text-main"
              >
                {PATTERNS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>

              {doc.background.pattern !== "none" && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-text-muted">Color</label>
                    <input
                      type="color"
                      value={safeHex(doc.background.patternColor, "#D9551E")}
                      onChange={(e) => onUpdateBackground({ patternColor: e.target.value })}
                      className="h-8 w-full cursor-pointer rounded border border-border-main bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-text-muted">
                      Opacity ({Math.round(doc.background.patternOpacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.02}
                      max={0.6}
                      step={0.02}
                      value={doc.background.patternOpacity}
                      onChange={(e) =>
                        onUpdateBackground({ patternOpacity: Number(e.target.value) })
                      }
                      className="w-full accent-[#10B981]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "text" && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Add Text Element
            </h2>
            <button
              type="button"
              onClick={() => handleAddText("heading")}
              className="w-full rounded-xl border border-border-main bg-bg-card p-3.5 text-left hover:border-[#D9551E]"
            >
              <div className="text-lg font-extrabold text-text-main">Add Headline</div>
              <div className="text-[11px] text-text-muted">Geist Bold • 56px</div>
            </button>
            <button
              type="button"
              onClick={() => handleAddText("subheading")}
              className="w-full rounded-xl border border-border-main bg-bg-card p-3.5 text-left hover:border-[#D9551E]"
            >
              <div className="text-sm font-medium text-text-main">Add Subheading</div>
              <div className="text-[11px] text-text-muted">Inter Regular • 24px</div>
            </button>
            <button
              type="button"
              onClick={() => handleAddText("mono")}
              className="w-full rounded-xl border border-border-main bg-bg-card p-3.5 text-left hover:border-[#D9551E]"
            >
              <div className="font-mono text-xs font-semibold text-[#10B981]">
                ADD MONO EYEBROW
              </div>
              <div className="mt-0.5 text-[11px] text-text-muted">Geist Mono • 16px</div>
            </button>
            <button
              type="button"
              onClick={() => handleAddText("pill")}
              className="w-full rounded-xl border border-border-main bg-bg-card p-3.5 text-left hover:border-[#D9551E]"
            >
              <span className="inline-block rounded-full bg-[#D9551E] px-3 py-1 font-mono text-[11px] font-bold text-white">
                BADGE PILL
              </span>
              <div className="mt-1.5 text-[11px] text-text-muted">
                Rounded badge with background
              </div>
            </button>
          </div>
        )}

        {tab === "elements" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Shapes & Frames
              </h2>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {(
                  [
                    { kind: "rectangle", label: "Rectangle" },
                    { kind: "circle", label: "Circle" },
                    { kind: "pill", label: "Pill" },
                    { kind: "line", label: "Divider Line" },
                    { kind: "code-window", label: "Code Window" },
                  ] as { kind: ShapeKind; label: string }[]
                ).map((s) => (
                  <button
                    key={s.kind}
                    type="button"
                    onClick={() => handleAddShape(s.kind)}
                    className="rounded-xl border border-border-main bg-bg-card px-3 py-2.5 text-xs font-medium text-text-main hover:border-[#D9551E]"
                  >
                    + {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border-main pt-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Developer Icons
              </h2>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {ICON_KEYS.map((key) => {
                  const def = ICON_DEFS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleAddIcon(key)}
                      className="flex items-center gap-2 rounded-xl border border-border-main bg-bg-card px-2.5 py-2 text-xs text-text-main hover:border-[#10B981]"
                    >
                      <svg
                        viewBox={def.viewBox}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0"
                      >
                        {def.paths.map((p, idx) => (
                          <path key={idx} d={p.d} />
                        ))}
                      </svg>
                      <span className="truncate">{def.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === "uploads" && (
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Upload Logo or Image
            </h2>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-(--border-strong) bg-bg-primary p-5 text-center transition-colors hover:border-[#D9551E]">
              <ImageIcon className="h-6 w-6 text-[#D9551E]" />
              <span className="text-xs font-semibold text-text-main">
                Click to upload PNG, JPEG, WEBP, or SVG
              </span>
              <span className="text-[11px] text-(--text-subtle)">
                Max 4 MB • Kept locally in browser session
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {uploadError && (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300">
                {uploadError}
              </p>
            )}

            {uploadedAssets.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-text-muted">
                  Session Uploads
                </div>
                {uploadedAssets.map((asset, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border-main bg-bg-card p-2"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.src}
                        alt={asset.name}
                        className="h-9 w-9 rounded object-contain bg-[#07080D]"
                      />
                      <span className="truncate text-xs text-text-main">
                        {asset.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBackground({
                          mode: "image",
                          imageSrc: asset.src,
                          overlayOpacity: 0.45,
                        })
                      }
                      className="shrink-0 rounded-lg border border-(--border-strong) px-2 py-1 text-[10px] font-semibold text-[#10B981] hover:border-[#10B981]"
                    >
                      Set Bg
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "layers" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Layers ({doc.layers.length})
              </h2>
              <span className="text-[10px] text-(--text-subtle)">Top to bottom</span>
            </div>

            {doc.layers.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-main p-4 text-center text-xs text-text-muted">
                No layers yet. Add text, shapes, or images from the sidebar.
              </p>
            ) : (
              <div className="space-y-1.5">
                {doc.layers
                  .slice()
                  .reverse()
                  .map((layer) => {
                    const selected = selectedLayerId === layer.id;
                    return (
                      <div
                        key={layer.id}
                        onClick={() => onSelectLayer(layer.id)}
                        className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 transition-colors ${
                          selected
                            ? "border-[#10B981] bg-[#10B981]/10"
                            : "border-border-main bg-bg-card hover:border-(--border-strong)"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-text-main">
                            {layer.name}
                          </div>
                          <div className="font-mono text-[10px] uppercase text-(--text-subtle)">
                            {layer.type}
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onMoveLayer(layer.id, "up")}
                            title="Bring Forward"
                            className="rounded p-1 text-text-muted hover:text-text-main"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveLayer(layer.id, "down")}
                            title="Send Backward"
                            className="rounded p-1 text-text-muted hover:text-text-main"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleVisibility(layer.id)}
                            title={layer.visible ? "Hide layer" : "Show layer"}
                            className="rounded p-1 text-text-muted hover:text-text-main"
                          >
                            {layer.visible ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleLock(layer.id)}
                            title={layer.locked ? "Unlock layer" : "Lock layer"}
                            className="rounded p-1 text-text-muted hover:text-text-main"
                          >
                            {layer.locked ? (
                              <Lock className="h-3.5 w-3.5 text-amber-400" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateLayer(layer.id)}
                            title="Duplicate layer"
                            className="rounded p-1 text-text-muted hover:text-text-main"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLayer(layer.id)}
                            title="Delete layer"
                            className="rounded p-1 text-text-muted hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
