"use client";

import React, { useEffect, useRef, useState } from "react";
import type { OGDocument, OGLayer } from "@/types/og";
import { OGDocumentRenderer } from "@/components/og-document-renderer";

type ResizeHandle = "nw" | "ne" | "sw" | "se" | "e" | "s";

interface CanvasStageProps {
  document: OGDocument;
  zoom: number;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onChangeLayer: (id: string, patch: Partial<OGLayer>, commitHistory?: boolean) => void;
  onCommitSnapshot: (doc: OGDocument) => void;
}

const SNAP_THRESHOLD = 10;

export function CanvasStage({
  document: doc,
  zoom,
  selectedLayerId,
  onSelectLayer,
  onChangeLayer,
  onCommitSnapshot,
}: CanvasStageProps) {
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  });
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const editSnapshotRef = useRef<OGDocument | null>(null);

  const dragRef = useRef<{
    mode: "move" | "resize";
    handle?: ResizeHandle;
    layerId: string;
    startPointerX: number;
    startPointerY: number;
    startX: number;
    startY: number;
    startW: number;
    startH: number;
    snapshotBefore: OGDocument;
    didMove: boolean;
  } | null>(null);

  const selectedLayer = doc.layers.find((l) => l.id === selectedLayerId) ?? null;

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const dx = (e.clientX - drag.startPointerX) / zoom;
      const dy = (e.clientY - drag.startPointerY) / zoom;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        drag.didMove = true;
      }

      if (drag.mode === "move") {
        let nextX = Math.round(drag.startX + dx);
        let nextY = Math.round(drag.startY + dy);

        // Snap to center or safe margins (48, 72)
        const centerX = nextX + drag.startW / 2;
        const centerY = nextY + drag.startH / 2;
        let guideX: number | null = null;
        let guideY: number | null = null;

        if (Math.abs(centerX - doc.width / 2) < SNAP_THRESHOLD) {
          nextX = Math.round(doc.width / 2 - drag.startW / 2);
          guideX = doc.width / 2;
        } else if (Math.abs(nextX - 72) < SNAP_THRESHOLD) {
          nextX = 72;
          guideX = 72;
        } else if (Math.abs(nextX + drag.startW - (doc.width - 72)) < SNAP_THRESHOLD) {
          nextX = doc.width - 72 - drag.startW;
          guideX = doc.width - 72;
        }

        if (Math.abs(centerY - doc.height / 2) < SNAP_THRESHOLD) {
          nextY = Math.round(doc.height / 2 - drag.startH / 2);
          guideY = doc.height / 2;
        } else if (Math.abs(nextY - 72) < SNAP_THRESHOLD) {
          nextY = 72;
          guideY = 72;
        }

        setGuides({ x: guideX, y: guideY });
        onChangeLayer(drag.layerId, { x: nextX, y: nextY }, false);
      } else if (drag.mode === "resize" && drag.handle) {
        let nextX = drag.startX;
        let nextY = drag.startY;
        let nextW = drag.startW;
        let nextH = drag.startH;

        if (drag.handle.includes("e")) {
          nextW = Math.max(24, Math.round(drag.startW + dx));
        }
        if (drag.handle.includes("s")) {
          nextH = Math.max(12, Math.round(drag.startH + dy));
        }
        if (drag.handle.includes("w")) {
          const proposedW = Math.max(24, Math.round(drag.startW - dx));
          nextX = drag.startX + (drag.startW - proposedW);
          nextW = proposedW;
        }
        if (drag.handle.includes("n")) {
          const proposedH = Math.max(12, Math.round(drag.startH - dy));
          nextY = drag.startY + (drag.startH - proposedH);
          nextH = proposedH;
        }

        onChangeLayer(
          drag.layerId,
          { x: nextX, y: nextY, width: nextW, height: nextH },
          false
        );
      }
    };

    const handlePointerUp = () => {
      const drag = dragRef.current;
      if (!drag) return;
      if (drag.didMove) {
        onCommitSnapshot(drag.snapshotBefore);
      }
      dragRef.current = null;
      setGuides({ x: null, y: null });
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [doc.height, doc.width, onChangeLayer, onCommitSnapshot, zoom]);

  const startMove = (e: React.PointerEvent, layer: OGLayer) => {
    onSelectLayer(layer.id);
    if (editingTextId && editingTextId !== layer.id) {
      setEditingTextId(null);
    }
    dragRef.current = {
      mode: "move",
      layerId: layer.id,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      startX: layer.x,
      startY: layer.y,
      startW: layer.width,
      startH: layer.height,
      snapshotBefore: doc,
      didMove: false,
    };
  };

  const startResize = (e: React.PointerEvent, handle: ResizeHandle, layer: OGLayer) => {
    e.stopPropagation();
    dragRef.current = {
      mode: "resize",
      handle,
      layerId: layer.id,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      startX: layer.x,
      startY: layer.y,
      startW: layer.width,
      startH: layer.height,
      snapshotBefore: doc,
      didMove: false,
    };
  };

  const scaledW = doc.width * zoom;
  const scaledH = doc.height * zoom;

  return (
    <div
      className="relative shadow-2xl ring-1 ring-(--border-strong)"
      style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
      onDoubleClick={() => {
        if (selectedLayer?.type === "text" && !selectedLayer.locked) {
          editSnapshotRef.current = doc;
          setEditingTextId(selectedLayer.id);
        }
      }}
    >
      <OGDocumentRenderer
        document={doc}
        scale={zoom}
        interactive
        selectedLayerId={selectedLayerId}
        onLayerPointerDown={startMove}
        onBackgroundPointerDown={() => {
          onSelectLayer(null);
          setEditingTextId(null);
        }}
      />

      {/* Alignment Snap Guides */}
      {guides.x !== null && (
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#10B981]"
          style={{ left: `${guides.x * zoom}px` }}
        />
      )}
      {guides.y !== null && (
        <div
          className="pointer-events-none absolute left-0 right-0 h-px bg-[#10B981]"
          style={{ top: `${guides.y * zoom}px` }}
        />
      )}

      {/* Resize Handles for Selected Layer */}
      {selectedLayer && !selectedLayer.locked && selectedLayer.visible && (
        <div
          className="pointer-events-none absolute"
          style={{
            left: `${selectedLayer.x * zoom}px`,
            top: `${selectedLayer.y * zoom}px`,
            width: `${selectedLayer.width * zoom}px`,
            height: `${selectedLayer.height * zoom}px`,
          }}
        >
          {(["nw", "ne", "sw", "se", "e", "s"] as ResizeHandle[]).map((handle) => {
            const posClass =
              handle === "nw"
                ? "-left-1.5 -top-1.5 cursor-nwse-resize"
                : handle === "ne"
                  ? "-right-1.5 -top-1.5 cursor-nesw-resize"
                  : handle === "sw"
                    ? "-left-1.5 -bottom-1.5 cursor-nesw-resize"
                    : handle === "se"
                      ? "-right-1.5 -bottom-1.5 cursor-nwse-resize"
                      : handle === "e"
                        ? "-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize"
                        : "-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize";

            return (
              <div
                key={handle}
                onPointerDown={(e) => startResize(e, handle, selectedLayer)}
                className={`pointer-events-auto touch-none absolute h-3.5 w-3.5 rounded-sm border border-[#07080D] bg-[#10B981] shadow ${posClass}`}
              />
            );
          })}
        </div>
      )}

      {/* Inline Text Edit Overlay on Double Click */}
      {editingTextId && selectedLayer?.id === editingTextId && selectedLayer.type === "text" && (
        <textarea
          autoFocus
          value={selectedLayer.content}
          onChange={(e) => onChangeLayer(selectedLayer.id, { content: e.target.value }, false)}
          onBlur={() => {
            if (editSnapshotRef.current && editSnapshotRef.current !== doc) {
              onCommitSnapshot(editSnapshotRef.current);
            }
            editSnapshotRef.current = null;
            setEditingTextId(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setEditingTextId(null);
          }}
          style={{
            position: "absolute",
            left: `${selectedLayer.x * zoom}px`,
            top: `${selectedLayer.y * zoom}px`,
            width: `${selectedLayer.width * zoom}px`,
            height: `${selectedLayer.height * zoom}px`,
            fontSize: `${Math.max(12, selectedLayer.fontSize * zoom)}px`,
            lineHeight: selectedLayer.lineHeight,
          }}
          className="z-20 resize-none rounded border-2 border-[#D9551E] bg-[#07080D]/90 p-2 text-white outline-none"
        />
      )}
    </div>
  );
}
