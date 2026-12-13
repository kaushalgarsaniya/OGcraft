"use client";

import React from "react";
import type {
  OGBackground,
  OGDocument,
  OGLayer,
  TextLayer,
  ShapeLayer,
  ImageLayer,
  IconLayer,
} from "@/types/og";
import { getCssFontFamily } from "@/lib/fonts";
import { ICON_DEFS } from "@/lib/icons";

export function buildBackgroundCss(bg: OGBackground): React.CSSProperties {
  if (bg.mode === "solid") {
    return { backgroundColor: bg.solidColor };
  }
  if (bg.mode === "gradient") {
    const stops = bg.gradient.stops
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((s) => `${s.color} ${s.position}%`)
      .join(", ");
    if (bg.gradient.kind === "radial") {
      return {
        backgroundColor: bg.solidColor,
        backgroundImage: `radial-gradient(circle at 50% 35%, ${stops})`,
      };
    }
    return {
      backgroundColor: bg.solidColor,
      backgroundImage: `linear-gradient(${bg.gradient.angle}deg, ${stops})`,
    };
  }
  return { backgroundColor: bg.solidColor };
}

function PatternOverlay({ bg }: { bg: OGBackground }) {
  if (bg.pattern === "none" || bg.patternOpacity <= 0) return null;

  if (bg.pattern === "radial-glow") {
    return (
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: bg.patternOpacity,
          backgroundImage: `radial-gradient(circle at 75% 25%, ${bg.patternColor}, transparent 55%)`,
        }}
      />
    );
  }

  if (bg.pattern === "grid") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ opacity: bg.patternOpacity }}
      >
        <defs>
          <pattern id="og-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke={bg.patternColor}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#og-grid)" />
      </svg>
    );
  }

  if (bg.pattern === "dots") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ opacity: bg.patternOpacity }}
      >
        <defs>
          <pattern id="og-dots" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill={bg.patternColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#og-dots)" />
      </svg>
    );
  }

  if (bg.pattern === "diagonal") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ opacity: bg.patternOpacity }}
      >
        <defs>
          <pattern
            id="og-diag"
            width="24"
            height="24"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="24"
              stroke={bg.patternColor}
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#og-diag)" />
      </svg>
    );
  }

  if (bg.pattern === "circuit") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ opacity: bg.patternOpacity }}
      >
        <defs>
          <pattern id="og-circuit" width="96" height="96" patternUnits="userSpaceOnUse">
            <path
              d="M0 24 H36 L48 36 H96 M24 0 V48 L36 60 V96"
              fill="none"
              stroke={bg.patternColor}
              strokeWidth="1.2"
            />
            <circle cx="36" cy="24" r="3" fill={bg.patternColor} />
            <circle cx="36" cy="60" r="3" fill={bg.patternColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#og-circuit)" />
      </svg>
    );
  }

  return null;
}

function renderShapeLayer(layer: ShapeLayer) {
  let fillStyle: React.CSSProperties = { backgroundColor: layer.fill };
  if (layer.useGradient && layer.gradient) {
    const stops = layer.gradient.stops
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((s) => `${s.color} ${s.position}%`)
      .join(", ");
    fillStyle = {
      backgroundImage:
        layer.gradient.kind === "radial"
          ? `radial-gradient(circle, ${stops})`
          : `linear-gradient(${layer.gradient.angle}deg, ${stops})`,
    };
  }

  const radius =
    layer.shapeKind === "circle" || layer.shapeKind === "pill"
      ? 9999
      : layer.borderRadius;

  const shadowCss = layer.shadow?.enabled
    ? `${layer.shadow.offsetX}px ${layer.shadow.offsetY}px ${layer.shadow.blur}px ${layer.shadow.color}`
    : undefined;

  return (
    <div
      className="h-full w-full overflow-hidden"
      style={{
        ...fillStyle,
        borderRadius: `${radius}px`,
        border:
          layer.strokeWidth > 0 && layer.strokeColor !== "transparent"
            ? `${layer.strokeWidth}px solid ${layer.strokeColor}`
            : undefined,
        boxShadow: shadowCss,
      }}
    >
      {layer.shapeKind === "code-window" && (
        <div
          className="flex items-center gap-2 border-b px-5 py-3.5"
          style={{
            borderColor:
              layer.strokeColor !== "transparent" ? layer.strokeColor : "rgba(148,163,184,0.2)",
            backgroundColor: "rgba(255,255,255,0.03)",
          }}
        >
          <span className="h-3 w-3 rounded-full bg-[#EF4444]" />
          <span className="h-3 w-3 rounded-full bg-[#F59E0B]" />
          <span className="h-3 w-3 rounded-full bg-[#10B981]" />
        </div>
      )}
    </div>
  );
}

function renderTextLayer(layer: TextLayer) {
  const shadowCss = layer.shadow?.enabled
    ? `${layer.shadow.offsetX}px ${layer.shadow.offsetY}px ${layer.shadow.blur}px ${layer.shadow.color}`
    : undefined;

  const hasPillBg = Boolean(layer.backgroundColor && layer.backgroundColor !== "transparent");

  return (
    <div
      className="h-full w-full whitespace-pre-wrap break-words"
      style={{
        fontFamily: getCssFontFamily(layer.fontFamily),
        fontSize: `${layer.fontSize}px`,
        fontWeight: layer.fontWeight,
        color: layer.color,
        textAlign: layer.textAlign,
        letterSpacing: `${layer.letterSpacing}px`,
        lineHeight: layer.lineHeight,
        backgroundColor: hasPillBg ? layer.backgroundColor : undefined,
        padding: hasPillBg
          ? `${layer.paddingY ?? 8}px ${layer.paddingX ?? 16}px`
          : undefined,
        borderRadius: hasPillBg ? `${layer.borderRadius ?? 8}px` : undefined,
        textShadow: shadowCss,
        display: "flex",
        flexDirection: "column",
        justifyContent: hasPillBg ? "center" : "flex-start",
      }}
    >
      {layer.content}
    </div>
  );
}

function renderImageLayer(layer: ImageLayer) {
  const shadowCss = layer.shadow?.enabled
    ? `${layer.shadow.offsetX}px ${layer.shadow.offsetY}px ${layer.shadow.blur}px ${layer.shadow.color}`
    : undefined;

  return (
    <div
      className="h-full w-full overflow-hidden"
      style={{
        borderRadius: `${layer.borderRadius}px`,
        border:
          layer.borderWidth > 0 && layer.borderColor !== "transparent"
            ? `${layer.borderWidth}px solid ${layer.borderColor}`
            : undefined,
        boxShadow: shadowCss,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={layer.src}
        alt={layer.name}
        draggable={false}
        className="h-full w-full select-none"
        style={{
          objectFit: layer.fit,
        }}
      />
    </div>
  );
}

function renderIconLayer(layer: IconLayer) {
  const def = ICON_DEFS[layer.iconName] ?? ICON_DEFS.sparkles;
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{
        backgroundColor: layer.backgroundColor,
        borderRadius: `${layer.borderRadius}px`,
        border:
          layer.borderWidth && layer.borderWidth > 0 && layer.borderColor
            ? `${layer.borderWidth}px solid ${layer.borderColor}`
            : undefined,
        padding: `${layer.padding}px`,
      }}
    >
      <svg
        viewBox={def.viewBox}
        fill="none"
        stroke={layer.color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-full w-full"
      >
        {def.paths.map((p, idx) => (
          <path key={idx} d={p.d} />
        ))}
      </svg>
    </div>
  );
}

export function LayerContent({ layer }: { layer: OGLayer }) {
  if (layer.type === "shape") return renderShapeLayer(layer);
  if (layer.type === "text") return renderTextLayer(layer);
  if (layer.type === "image") return renderImageLayer(layer);
  if (layer.type === "icon") return renderIconLayer(layer);
  return null;
}

interface OGDocumentRendererProps {
  document: OGDocument;
  scale?: number;
  className?: string;
  interactive?: boolean;
  selectedLayerId?: string | null;
  onLayerPointerDown?: (e: React.PointerEvent, layer: OGLayer) => void;
  onBackgroundPointerDown?: () => void;
}

export function OGDocumentRenderer({
  document: doc,
  scale = 1,
  className = "",
  interactive = false,
  selectedLayerId = null,
  onLayerPointerDown,
  onBackgroundPointerDown,
}: OGDocumentRendererProps) {
  const bgStyle = buildBackgroundCss(doc.background);

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        width: `${doc.width * scale}px`,
        height: `${doc.height * scale}px`,
      }}
    >
      <div
        onPointerDown={(e) => {
          if (e.target === e.currentTarget && onBackgroundPointerDown) {
            onBackgroundPointerDown();
          }
        }}
        style={{
          width: `${doc.width}px`,
          height: `${doc.height}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "relative",
          overflow: "hidden",
          ...bgStyle,
        }}
      >
        {doc.background.mode === "image" && doc.background.imageSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={doc.background.imageSrc}
            alt="Background artwork"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{
              objectFit: doc.background.imageFit,
              opacity: doc.background.imageOpacity,
            }}
          />
        )}

        {doc.background.overlayOpacity > 0 && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundColor: doc.background.overlayColor,
              opacity: doc.background.overlayOpacity,
            }}
          />
        )}

        <PatternOverlay bg={doc.background} />

        {doc.layers.map((layer) => {
          if (!layer.visible) return null;
          const isSelected = interactive && selectedLayerId === layer.id;

          return (
            <div
              key={layer.id}
              onPointerDown={(e) => {
                if (interactive && !layer.locked && onLayerPointerDown) {
                  e.stopPropagation();
                  onLayerPointerDown(e, layer);
                }
              }}
              style={{
                position: "absolute",
                left: `${layer.x}px`,
                top: `${layer.y}px`,
                width: `${layer.width}px`,
                height: `${layer.height}px`,
                opacity: layer.opacity,
                transform: layer.rotation ? `rotate(${layer.rotation}deg)` : undefined,
                cursor: interactive ? (layer.locked ? "not-allowed" : "move") : "default",
                touchAction: interactive && !layer.locked ? "none" : "auto",
                outline: isSelected ? "2px solid #22D3EE" : undefined,
                outlineOffset: isSelected ? "2px" : undefined,
              }}
            >
              <LayerContent layer={layer} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
