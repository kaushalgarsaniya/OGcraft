"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { OGBackground, OGDocument, OGLayer } from "@/types/og";
import { TEMPLATES, cloneDocument } from "@/lib/templates";
import { loadActiveDocument, saveActiveDocument } from "@/lib/storage";
import { exportDocumentBlob } from "@/lib/render-canvas";
import { LeftSidebar } from "@/components/editor/left-sidebar";
import { RightSidebar } from "@/components/editor/right-sidebar";
import { CanvasStage } from "@/components/editor/canvas-stage";
import { SocialPreviewModal } from "@/components/social-preview";
import { useTheme } from "@/components/theme-provider";
import { OGCraftApertureMark, OGCraftWordmark } from "@/components/brand-logo";
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Eye,
  Download,
  RotateCcw,
  Layers,
  Sliders,
  PanelLeft,
  Sun,
  Moon,
  Loader2,
  Code2,
} from "lucide-react";

const MAX_HISTORY = 40;

export function VisualEditor() {
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const { theme, toggleTheme } = useTheme();

  const [doc, setDoc] = useState<OGDocument>(() => cloneDocument(TEMPLATES[0].document));
  const [initialDoc, setInitialDoc] = useState<OGDocument>(() =>
    cloneDocument(TEMPLATES[0].document)
  );
  const [past, setPast] = useState<OGDocument[]>([]);
  const [future, setFuture] = useState<OGDocument[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const [zoom, setZoom] = useState(0.62);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<"png" | "jpeg" | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [mobilePanel, setMobilePanel] = useState<"tools" | "canvas" | "properties">("canvas");

  const stageContainerRef = useRef<HTMLDivElement>(null);
  const hydratedRef = useRef(false);
  const lastHistoryGroupRef = useRef<{ key: string; at: number } | null>(null);

  // Hydrate initial document from ?template= or localStorage
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (templateParam) {
        const found = TEMPLATES.find((t) => t.id === templateParam);
        if (found) {
          const fresh = cloneDocument(found.document);
          hydratedRef.current = true;
          setDoc(fresh);
          setInitialDoc(fresh);
          saveActiveDocument(fresh);
          return;
        }
      }
      const saved = loadActiveDocument();
      hydratedRef.current = true;
      if (saved) {
        setDoc(saved);
        const tplSource = saved.metadata?.sourceTemplateId
          ? TEMPLATES.find((t) => t.id === saved.metadata?.sourceTemplateId)?.document
          : undefined;
        setInitialDoc(tplSource ? cloneDocument(tplSource) : saved);
      }
    });
    return () => {
      active = false;
    };
  }, [templateParam]);

  // Persist active document to session localStorage (only after hydration)
  useEffect(() => {
    if (!hydratedRef.current) return;
    saveActiveDocument(doc);
  }, [doc]);

  // Fit canvas zoom nicely to viewport width
  const fitCanvas = useCallback(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    const availW = el.clientWidth - 48;
    const availH = el.clientHeight - 48;
    if (availW <= 0 || availH <= 0) return;
    const next = Math.min(availW / 1200, availH / 630, 0.9);
    setZoom(Math.max(0.22, Number(next.toFixed(2))));
  }, []);

  useEffect(() => {
    fitCanvas();
    const obs = new ResizeObserver(fitCanvas);
    if (stageContainerRef.current) obs.observe(stageContainerRef.current);
    return () => obs.disconnect();
  }, [fitCanvas]);

  const commitDoc = useCallback(
    (updater: (prev: OGDocument) => OGDocument, coalesceKey?: string) => {
      setDoc((prev) => {
        const next = updater(prev);
        const now = Date.now();
        const last = lastHistoryGroupRef.current;
        const shouldCoalesce =
          Boolean(coalesceKey) &&
          last !== null &&
          last.key === coalesceKey &&
          now - last.at < 600;

        if (!shouldCoalesce) {
          setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), prev]);
        }
        lastHistoryGroupRef.current = coalesceKey ? { key: coalesceKey, at: now } : null;
        setFuture([]);
        return next;
      });
    },
    []
  );

  const handleCommitSnapshot = useCallback((snapshotBefore: OGDocument) => {
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), snapshotBefore]);
    setFuture([]);
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setDoc((current) => {
        setFuture((f) => [current, ...f]);
        return previous;
      });
      return p.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const [next, ...rest] = f;
      setDoc((current) => {
        setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), current]);
        return next;
      });
      return rest;
    });
  }, []);

  const handleChangeLayer = useCallback(
    (id: string, patch: Partial<OGLayer>, commit = true) => {
      const apply = (prev: OGDocument): OGDocument => ({
        ...prev,
        layers: prev.layers.map((l) => (l.id === id ? ({ ...l, ...patch } as OGLayer) : l)),
      });
      if (commit) {
        const keys = Object.keys(patch).sort().join(",");
        commitDoc(apply, `layer:${id}:${keys}`);
      } else {
        setDoc(apply);
      }
    },
    [commitDoc]
  );

  const handleAddLayer = useCallback(
    (layer: OGLayer) => {
      commitDoc((prev) => ({
        ...prev,
        layers: [...prev.layers, layer],
      }));
      setSelectedLayerId(layer.id);
    },
    [commitDoc]
  );

  const handleDeleteLayer = useCallback(
    (id: string) => {
      commitDoc((prev) => ({
        ...prev,
        layers: prev.layers.filter((l) => l.id !== id),
      }));
      setSelectedLayerId((curr) => (curr === id ? null : curr));
    },
    [commitDoc]
  );

  const handleDuplicateLayer = useCallback(
    (id: string) => {
      const target = doc.layers.find((l) => l.id === id);
      if (!target) return;
      const copy: OGLayer = {
        ...JSON.parse(JSON.stringify(target)),
        id: `${target.type}-${Date.now()}`,
        name: `${target.name} Copy`,
        x: target.x + 24,
        y: target.y + 24,
      };
      commitDoc((prev) => ({
        ...prev,
        layers: [...prev.layers, copy],
      }));
      setSelectedLayerId(copy.id);
    },
    [commitDoc, doc.layers]
  );

  const handleMoveLayer = useCallback(
    (id: string, direction: "up" | "down") => {
      commitDoc((prev) => {
        const idx = prev.layers.findIndex((l) => l.id === id);
        if (idx === -1) return prev;
        const targetIdx = direction === "up" ? idx + 1 : idx - 1;
        if (targetIdx < 0 || targetIdx >= prev.layers.length) return prev;
        const nextLayers = [...prev.layers];
        const [item] = nextLayers.splice(idx, 1);
        nextLayers.splice(targetIdx, 0, item);
        return { ...prev, layers: nextLayers };
      });
    },
    [commitDoc]
  );

  const handleToggleVisibility = useCallback(
    (id: string) => {
      commitDoc((prev) => ({
        ...prev,
        layers: prev.layers.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)),
      }));
    },
    [commitDoc]
  );

  const handleToggleLock = useCallback(
    (id: string) => {
      commitDoc((prev) => ({
        ...prev,
        layers: prev.layers.map((l) => (l.id === id ? { ...l, locked: !l.locked } : l)),
      }));
    },
    [commitDoc]
  );

  const handleAlignLayer = useCallback(
    (id: string, axis: "center-x" | "center-y") => {
      commitDoc((prev) => ({
        ...prev,
        layers: prev.layers.map((l) => {
          if (l.id !== id) return l;
          if (axis === "center-x") {
            return { ...l, x: Math.round((prev.width - l.width) / 2) };
          }
          return { ...l, y: Math.round((prev.height - l.height) / 2) };
        }),
      }));
    },
    [commitDoc]
  );

  const handleUpdateBackground = useCallback(
    (patch: Partial<OGBackground>) => {
      commitDoc((prev) => ({
        ...prev,
        background: { ...prev.background, ...patch },
      }));
    },
    [commitDoc]
  );

  const handleReplaceDocument = useCallback(
    (nextDoc: OGDocument) => {
      commitDoc(() => nextDoc);
      setSelectedLayerId(null);
    },
    [commitDoc]
  );

  const handleReset = () => {
    const sourceTpl = doc.metadata?.sourceTemplateId
      ? TEMPLATES.find((t) => t.id === doc.metadata?.sourceTemplateId)?.document
      : undefined;
    const base = sourceTpl ?? initialDoc;
    commitDoc(() => cloneDocument(base));
    setSelectedLayerId(null);
  };

  const handleExport = async (format: "png" | "jpeg") => {
    setExportingFormat(format);
    setExportStatus(null);
    try {
      const blob = await exportDocumentBlob(doc, format, 0.94);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeName = (doc.title || "ogcraft-image")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      a.href = url;
      a.download = `${safeName || "ogcraft"}-1200x630.${format === "jpeg" ? "jpg" : "png"}`;
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus(`Exported 1200×630 ${format.toUpperCase()}`);
      setTimeout(() => setExportStatus(null), 3000);
    } catch {
      setExportStatus("Export failed. Please try again.");
    } finally {
      setExportingFormat(null);
    }
  };

  // Global keyboard shortcuts inside the editor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isEditingInput =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        if (isEditingInput) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        if (isEditingInput) return;
        e.preventDefault();
        handleRedo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
        if (isEditingInput || !selectedLayerId) return;
        e.preventDefault();
        handleDuplicateLayer(selectedLayerId);
      } else if (
        (e.key === "Delete" || e.key === "Backspace") &&
        !isEditingInput &&
        selectedLayerId
      ) {
        e.preventDefault();
        handleDeleteLayer(selectedLayerId);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDeleteLayer, handleDuplicateLayer, handleRedo, handleUndo, selectedLayerId]);

  const selectedLayer = doc.layers.find((l) => l.id === selectedLayerId) ?? null;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg-primary text-text-main">
      {/* Editor Top Toolbar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border-main bg-bg-secondary px-2.5 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden sm:flex-initial">
          <Link
            href="/"
            aria-label="OGCraft Home"
            className="flex shrink-0 items-center px-1.5 py-1 text-text-main sm:px-2"
          >
            <OGCraftApertureMark className="h-6 w-auto sm:hidden" />
            <OGCraftWordmark className="hidden h-7 w-auto sm:block" />
          </Link>

          <span className="hidden text-(--border-strong) sm:inline">/</span>

          <input
            type="text"
            value={doc.title}
            onChange={(e) => setDoc((prev) => ({ ...prev, title: e.target.value }))}
            aria-label="Document title"
            className="min-w-0 flex-1 max-w-35 truncate rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-text-main outline-none hover:border-border-main focus:border-[#D9551E] sm:w-48 sm:max-w-none sm:flex-initial sm:px-2 sm:text-sm"
          />
        </div>

        {/* Center Undo/Redo & Zoom Controls */}
        <div className="hidden md:flex items-center gap-1 rounded-xl border border-border-main bg-bg-primary p-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-card hover:text-text-main disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-card hover:text-text-main disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <div className="mx-1 h-4 w-px bg-border-main" />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.08).toFixed(2))))}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-card hover:text-text-main"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={fitCanvas}
            title="Fit to screen"
            className="min-w-12 rounded-lg px-1.5 py-1 font-mono text-xs text-text-main hover:bg-bg-card"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.08).toFixed(2))))}
            title="Zoom In"
            aria-label="Zoom In"
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-card hover:text-text-main"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {exportStatus && (
            <span className="hidden xl:inline-block rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
              {exportStatus}
            </span>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-border-main bg-bg-primary text-text-muted hover:text-text-main"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset Canvas"
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs font-medium text-text-muted hover:text-text-main"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs font-medium text-text-main hover:border-[#10B981]"
          >
            <Eye className="h-3.5 w-3.5 text-[#10B981]" />
            <span className="hidden sm:inline">Preview</span>
          </button>

          <Link
            href="/tools"
            title="OG Metadata Generator"
            className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-border-main bg-bg-primary px-2.5 py-1.5 text-xs font-medium text-text-main hover:border-[#D9551E]"
          >
            <Code2 className="h-3.5 w-3.5 text-[#D9551E]" />
            <span>Meta</span>
          </Link>

          <button
            type="button"
            onClick={() => handleExport("png")}
            disabled={exportingFormat !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9551E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B94414] disabled:opacity-60"
          >
            {exportingFormat === "png" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>PNG</span>
          </button>

          <button
            type="button"
            onClick={() => handleExport("jpeg")}
            disabled={exportingFormat !== null}
            className="inline-flex items-center gap-1.5 rounded-lg border border-(--border-strong) bg-bg-card px-2.5 py-1.5 text-xs font-semibold text-text-main hover:border-[#10B981] disabled:opacity-60"
          >
            {exportingFormat === "jpeg" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5 text-[#10B981]" />
            )}
            <span>JPEG</span>
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Panel Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-main bg-bg-secondary px-3 py-2 lg:hidden">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMobilePanel("tools")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
              mobilePanel === "tools"
                ? "bg-[#D9551E] text-white"
                : "bg-bg-primary text-text-muted"
            }`}
          >
            <PanelLeft className="h-3.5 w-3.5" />
            <span>Tools</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel("canvas")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
              mobilePanel === "canvas"
                ? "bg-[#D9551E] text-white"
                : "bg-bg-primary text-text-muted"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Canvas</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel("properties")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
              mobilePanel === "properties"
                ? "bg-[#D9551E] text-white"
                : "bg-bg-primary text-text-muted"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Props</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.08).toFixed(2))))}
            className="rounded border border-border-main p-1 text-text-muted"
            aria-label="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={fitCanvas}
            className="rounded px-1 font-mono text-[11px] text-text-main"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.08).toFixed(2))))}
            className="rounded border border-border-main p-1 text-text-muted"
            aria-label="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            className="rounded border border-border-main p-1 text-text-muted disabled:opacity-35"
            aria-label="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            className="rounded border border-border-main p-1 text-text-muted disabled:opacity-35"
            aria-label="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Three-Panel Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Design Tools */}
        <div
          className={`h-full w-full overflow-hidden lg:block lg:w-72 lg:shrink-0 ${
            mobilePanel === "tools" ? "block" : "hidden"
          }`}
        >
          <LeftSidebar
            document={doc}
            selectedLayerId={selectedLayerId}
            onSelectLayer={(id) => {
              setSelectedLayerId(id);
            }}
            onReplaceDocument={(next) => {
              handleReplaceDocument(next);
              setMobilePanel("canvas");
            }}
            onUpdateBackground={handleUpdateBackground}
            onAddLayer={handleAddLayer}
            onMoveLayer={handleMoveLayer}
            onToggleVisibility={handleToggleVisibility}
            onToggleLock={handleToggleLock}
            onDuplicateLayer={handleDuplicateLayer}
            onDeleteLayer={handleDeleteLayer}
          />
        </div>

        {/* Center Editable Canvas Stage */}
        <main
          ref={stageContainerRef}
          className={`canvas-checkerboard relative flex-1 flex-col items-center justify-center overflow-auto p-6 ${
            mobilePanel === "canvas" ? "flex" : "hidden lg:flex"
          }`}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedLayerId(null);
            }
          }}
        >
          <CanvasStage
            document={doc}
            zoom={zoom}
            selectedLayerId={selectedLayerId}
            onSelectLayer={setSelectedLayerId}
            onChangeLayer={handleChangeLayer}
            onCommitSnapshot={handleCommitSnapshot}
          />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[11px] text-(--text-subtle)">
            <span className="font-mono">1200 × 630 px</span>
            <span>•</span>
            <span>Drag to move • Drag corner handles to resize • Double-click text to edit</span>
          </div>
        </main>

        {/* Right Properties Inspector */}
        <div
          className={`h-full w-full overflow-hidden lg:block lg:w-72 lg:shrink-0 ${
            mobilePanel === "properties" ? "block" : "hidden"
          }`}
        >
          <RightSidebar
            document={doc}
            selectedLayer={selectedLayer}
            onChangeLayer={handleChangeLayer}
            onAlignLayer={handleAlignLayer}
            onMoveLayer={handleMoveLayer}
            onDuplicateLayer={handleDuplicateLayer}
            onDeleteLayer={handleDeleteLayer}
          />
        </div>
      </div>

      <SocialPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        document={doc}
      />
    </div>
  );
}
