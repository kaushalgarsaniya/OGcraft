"use client";

import React from "react";
import type {
  FontFamilyOption,
  IconKind,
  OGDocument,
  OGLayer,
} from "@/types/og";
import { FONT_OPTIONS } from "@/lib/fonts";
import { ICON_DEFS, ICON_KEYS } from "@/lib/icons";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Copy,
  Trash2,
} from "lucide-react";

interface RightSidebarProps {
  document: OGDocument;
  selectedLayer: OGLayer | null;
  onChangeLayer: (id: string, patch: Partial<OGLayer>, commit?: boolean) => void;
  onAlignLayer: (id: string, axis: "center-x" | "center-y") => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
}

function safeHex(val: string | undefined, fallback = "#D9551E"): string {
  if (!val) return fallback;
  const t = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(t) ? t : fallback;
}

export function RightSidebar({
  document: doc,
  selectedLayer,
  onChangeLayer,
  onAlignLayer,
  onMoveLayer,
  onDuplicateLayer,
  onDeleteLayer,
}: RightSidebarProps) {
  if (!selectedLayer) {
    return (
      <aside className="flex h-full flex-col border-l border-border-main bg-bg-secondary p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Properties
        </h2>
        <div className="mt-4 rounded-xl border border-dashed border-border-main bg-bg-primary p-4 text-xs leading-relaxed text-text-muted">
          Click any text, shape, icon, or image on the canvas to inspect and edit its typography,
          colors, dimensions, shadow, and alignment.
        </div>

        <div className="mt-6 space-y-2 border-t border-border-main pt-4 text-xs">
          <div className="flex justify-between text-text-muted">
            <span>Canvas Size</span>
            <span className="font-mono text-text-main">
              {doc.width} × {doc.height} px
            </span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Aspect Ratio</span>
            <span className="font-mono text-text-main">1.91 : 1</span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Layers</span>
            <span className="font-mono text-text-main">{doc.layers.length}</span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Background</span>
            <span className="font-mono capitalize text-text-main">
              {doc.background.mode}
            </span>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex h-full flex-col overflow-y-auto border-l border-border-main bg-bg-secondary p-4">
      <div className="flex items-center justify-between border-b border-border-main pb-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            {selectedLayer.type} Properties
          </h2>
          <p className="mt-0.5 truncate text-xs text-text-muted">
            {selectedLayer.name}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onDuplicateLayer(selectedLayer.id)}
            title="Duplicate"
            className="rounded-lg border border-border-main p-1.5 text-text-muted hover:text-text-main"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteLayer(selectedLayer.id)}
            title="Delete"
            className="rounded-lg border border-border-main p-1.5 text-text-muted hover:border-red-500/50 hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-5">
        {/* Layer Name */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-text-muted">
            Layer Label
          </label>
          <input
            type="text"
            value={selectedLayer.name}
            onChange={(e) => onChangeLayer(selectedLayer.id, { name: e.target.value })}
            className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs text-text-main outline-none focus:border-[#D9551E]"
          />
        </div>

        {/* TEXT PROPERTIES */}
        {selectedLayer.type === "text" && (
          <div className="space-y-3.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-text-muted">
                Content
              </label>
              <textarea
                rows={3}
                value={selectedLayer.content}
                onChange={(e) => onChangeLayer(selectedLayer.id, { content: e.target.value })}
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs text-text-main outline-none focus:border-[#D9551E]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-text-muted">
                Font Family
              </label>
              <select
                value={selectedLayer.fontFamily}
                onChange={(e) =>
                  onChangeLayer(selectedLayer.id, {
                    fontFamily: e.target.value as FontFamilyOption,
                  })
                }
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs text-text-main"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Size (px)
                </label>
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={selectedLayer.fontSize}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      fontSize: Math.max(10, Number(e.target.value) || 16),
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Weight
                </label>
                <select
                  value={selectedLayer.fontWeight}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      fontWeight: Number(e.target.value) as 400 | 500 | 600 | 700 | 800,
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2 py-1.5 text-xs text-text-main"
                >
                  <option value={400}>Regular (400)</option>
                  <option value={500}>Medium (500)</option>
                  <option value={600}>Semibold (600)</option>
                  <option value={700}>Bold (700)</option>
                  <option value={800}>Extrabold (800)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Text Color
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={safeHex(selectedLayer.color, "#F8FAFC")}
                    onChange={(e) => onChangeLayer(selectedLayer.id, { color: e.target.value })}
                    className="h-8 w-9 cursor-pointer rounded border border-border-main bg-transparent"
                  />
                  <input
                    type="text"
                    value={selectedLayer.color}
                    onChange={(e) => onChangeLayer(selectedLayer.id, { color: e.target.value })}
                    className="w-full rounded border border-border-main bg-bg-primary px-2 py-1 font-mono text-[11px] text-text-main"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Text Align
                </label>
                <div className="grid grid-cols-3 rounded-lg border border-border-main bg-bg-primary p-0.5">
                  {(
                    [
                      { v: "left", icon: <AlignLeft className="h-3.5 w-3.5" /> },
                      { v: "center", icon: <AlignCenter className="h-3.5 w-3.5" /> },
                      { v: "right", icon: <AlignRight className="h-3.5 w-3.5" /> },
                    ] as const
                  ).map((a) => (
                    <button
                      key={a.v}
                      type="button"
                      onClick={() => onChangeLayer(selectedLayer.id, { textAlign: a.v })}
                      className={`flex items-center justify-center rounded py-1.5 ${
                        selectedLayer.textAlign === a.v
                          ? "bg-[#D9551E] text-white"
                          : "text-text-muted"
                      }`}
                    >
                      {a.icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Letter Spacing ({selectedLayer.letterSpacing}px)
                </label>
                <input
                  type="range"
                  min={-3}
                  max={8}
                  step={0.2}
                  value={selectedLayer.letterSpacing}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, { letterSpacing: Number(e.target.value) })
                  }
                  className="w-full accent-[#D9551E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Line Height ({selectedLayer.lineHeight})
                </label>
                <input
                  type="range"
                  min={0.9}
                  max={2.2}
                  step={0.05}
                  value={selectedLayer.lineHeight}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, { lineHeight: Number(e.target.value) })
                  }
                  className="w-full accent-[#D9551E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Pill Background
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={safeHex(selectedLayer.backgroundColor, "#D9551E")}
                    onChange={(e) =>
                      onChangeLayer(selectedLayer.id, {
                        backgroundColor: e.target.value,
                        paddingX: selectedLayer.paddingX ?? 16,
                        paddingY: selectedLayer.paddingY ?? 8,
                        borderRadius: selectedLayer.borderRadius ?? 10,
                      })
                    }
                    className="h-8 w-9 cursor-pointer rounded border border-border-main bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeLayer(selectedLayer.id, { backgroundColor: undefined })
                    }
                    className="flex-1 rounded border border-border-main px-2 py-1 text-[10px] text-text-muted hover:text-text-main"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Pill Radius ({selectedLayer.borderRadius ?? 0}px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={selectedLayer.borderRadius ?? 0}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      borderRadius: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                />
              </div>
            </div>
          </div>
        )}

        {/* SHAPE PROPERTIES */}
        {selectedLayer.type === "shape" && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Fill Color
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={safeHex(selectedLayer.fill, "#182338")}
                    onChange={(e) => onChangeLayer(selectedLayer.id, { fill: e.target.value })}
                    className="h-8 w-9 cursor-pointer rounded border border-border-main bg-transparent"
                  />
                  <input
                    type="text"
                    value={selectedLayer.fill}
                    onChange={(e) => onChangeLayer(selectedLayer.id, { fill: e.target.value })}
                    className="w-full rounded border border-border-main bg-bg-primary px-2 py-1 font-mono text-[11px] text-text-main"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Border Color
                </label>
                <input
                  type="color"
                  value={safeHex(selectedLayer.strokeColor, "#334563")}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, { strokeColor: e.target.value })
                  }
                  className="h-8 w-full cursor-pointer rounded border border-border-main bg-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Border Width
                </label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={selectedLayer.strokeWidth}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      strokeWidth: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Corner Radius
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={selectedLayer.borderRadius}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      borderRadius: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                />
              </div>
            </div>
          </div>
        )}

        {/* IMAGE PROPERTIES */}
        {selectedLayer.type === "image" && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Image Fit
                </label>
                <select
                  value={selectedLayer.fit}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      fit: e.target.value as "cover" | "contain" | "fill",
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2 py-1.5 text-xs text-text-main"
                >
                  <option value="contain">Contain</option>
                  <option value="cover">Cover</option>
                  <option value="fill">Fill</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Radius (px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={selectedLayer.borderRadius}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      borderRadius: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                />
              </div>
            </div>
          </div>
        )}

        {/* ICON PROPERTIES */}
        {selectedLayer.type === "icon" && (
          <div className="space-y-3.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-text-muted">
                Icon Symbol
              </label>
              <select
                value={selectedLayer.iconName}
                onChange={(e) =>
                  onChangeLayer(selectedLayer.id, {
                    iconName: e.target.value as IconKind,
                  })
                }
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs text-text-main"
              >
                {ICON_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {ICON_DEFS[k].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Icon Color
                </label>
                <input
                  type="color"
                  value={safeHex(selectedLayer.color, "#10B981")}
                  onChange={(e) => onChangeLayer(selectedLayer.id, { color: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded border border-border-main bg-transparent"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Bg Color
                </label>
                <input
                  type="color"
                  value={safeHex(selectedLayer.backgroundColor, "#182338")}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, { backgroundColor: e.target.value })
                  }
                  className="h-8 w-full cursor-pointer rounded border border-border-main bg-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Radius (px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={selectedLayer.borderRadius}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      borderRadius: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-muted">
                  Padding (px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={selectedLayer.padding}
                  onChange={(e) =>
                    onChangeLayer(selectedLayer.id, {
                      padding: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-main"
                />
              </div>
            </div>
          </div>
        )}

        {/* SHADOW TOGGLE (text, shape, image) */}
        {"shadow" in selectedLayer && (
          <div className="border-t border-border-main pt-3">
            <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-text-main">
              <span>Drop Shadow</span>
              <input
                type="checkbox"
                checked={selectedLayer.shadow.enabled}
                onChange={(e) =>
                  onChangeLayer(selectedLayer.id, {
                    shadow: { ...selectedLayer.shadow, enabled: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#D9551E]"
              />
            </label>
          </div>
        )}

        {/* COMMON TRANSFORM & OPACITY */}
        <div className="space-y-3 border-t border-border-main pt-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-text-muted">
              Opacity ({Math.round(selectedLayer.opacity * 100)}%)
            </label>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={selectedLayer.opacity}
              onChange={(e) =>
                onChangeLayer(selectedLayer.id, { opacity: Number(e.target.value) })
              }
              className="w-full accent-[#10B981]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[10px] text-text-muted">X</label>
              <input
                type="number"
                value={selectedLayer.x}
                onChange={(e) =>
                  onChangeLayer(selectedLayer.id, { x: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2 py-1 font-mono text-xs text-text-main"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] text-text-muted">Y</label>
              <input
                type="number"
                value={selectedLayer.y}
                onChange={(e) =>
                  onChangeLayer(selectedLayer.id, { y: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2 py-1 font-mono text-xs text-text-main"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] text-text-muted">Width</label>
              <input
                type="number"
                min={12}
                value={selectedLayer.width}
                onChange={(e) =>
                  onChangeLayer(selectedLayer.id, {
                    width: Math.max(12, Number(e.target.value) || 12),
                  })
                }
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2 py-1 font-mono text-xs text-text-main"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] text-text-muted">Height</label>
              <input
                type="number"
                min={4}
                value={selectedLayer.height}
                onChange={(e) =>
                  onChangeLayer(selectedLayer.id, {
                    height: Math.max(4, Number(e.target.value) || 4),
                  })
                }
                className="w-full rounded-lg border border-border-main bg-bg-primary px-2 py-1 font-mono text-xs text-text-main"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onAlignLayer(selectedLayer.id, "center-x")}
              className="rounded-lg border border-border-main bg-bg-primary py-1.5 text-[11px] font-medium text-text-main hover:border-[#10B981]"
            >
              Center H
            </button>
            <button
              type="button"
              onClick={() => onAlignLayer(selectedLayer.id, "center-y")}
              className="rounded-lg border border-border-main bg-bg-primary py-1.5 text-[11px] font-medium text-text-main hover:border-[#10B981]"
            >
              Center V
            </button>
            <button
              type="button"
              onClick={() => onMoveLayer(selectedLayer.id, "up")}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-primary py-1.5 text-[11px] font-medium text-text-main hover:border-[#D9551E]"
            >
              <ArrowUp className="h-3 w-3" /> Forward
            </button>
            <button
              type="button"
              onClick={() => onMoveLayer(selectedLayer.id, "down")}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-primary py-1.5 text-[11px] font-medium text-text-main hover:border-[#D9551E]"
            >
              <ArrowDown className="h-3 w-3" /> Backward
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
