import type {
  OGBackground,
  OGDocument,
  OGLayer,
  TextLayer,
  ShapeLayer,
  ImageLayer,
  IconLayer,
} from "@/types/og";
import { getCanvasFontFamily } from "@/lib/fonts";
import { ICON_DEFS } from "@/lib/icons";

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: "cover" | "contain" | "fill"
) {
  if (fit === "fill") {
    ctx.drawImage(img, x, y, w, h);
    return;
  }
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let drawX = x;
  let drawY = y;

  if (fit === "cover") {
    if (imgRatio > boxRatio) {
      drawH = h;
      drawW = h * imgRatio;
      drawX = x - (drawW - w) / 2;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      drawY = y - (drawH - h) / 2;
    }
  } else {
    // contain
    if (imgRatio > boxRatio) {
      drawW = w;
      drawH = w / imgRatio;
      drawY = y + (h - drawH) / 2;
    } else {
      drawH = h;
      drawW = h * imgRatio;
      drawX = x + (w - drawW) / 2;
    }
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

function createLinearGradient(
  ctx: CanvasRenderingContext2D,
  angleDeg: number,
  x: number,
  y: number,
  w: number,
  h: number,
  stops: { color: string; position: number }[]
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
  const half = len / 2;
  const grad = ctx.createLinearGradient(
    cx - Math.cos(rad) * half,
    cy - Math.sin(rad) * half,
    cx + Math.cos(rad) * half,
    cy + Math.sin(rad) * half
  );
  for (const s of stops.slice().sort((a, b) => a.position - b.position)) {
    grad.addColorStop(Math.max(0, Math.min(1, s.position / 100)), s.color);
  }
  return grad;
}

async function drawBackground(
  ctx: CanvasRenderingContext2D,
  bg: OGBackground,
  width: number,
  height: number
) {
  ctx.fillStyle = bg.solidColor;
  ctx.fillRect(0, 0, width, height);

  if (bg.mode === "gradient") {
    if (bg.gradient.kind === "radial") {
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        0,
        width * 0.5,
        height * 0.35,
        Math.max(width, height) * 0.75
      );
      for (const s of bg.gradient.stops.slice().sort((a, b) => a.position - b.position)) {
        grad.addColorStop(Math.max(0, Math.min(1, s.position / 100)), s.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = createLinearGradient(
        ctx,
        bg.gradient.angle,
        0,
        0,
        width,
        height,
        bg.gradient.stops
      );
      ctx.fillRect(0, 0, width, height);
    }
  } else if (bg.mode === "image" && bg.imageSrc) {
    try {
      const img = await loadImage(bg.imageSrc);
      ctx.save();
      ctx.globalAlpha = bg.imageOpacity;
      drawImageFitted(ctx, img, 0, 0, width, height, bg.imageFit);
      ctx.restore();
    } catch {
      // keep solid fallback if image fails
    }
  }

  if (bg.overlayOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = bg.overlayOpacity;
    ctx.fillStyle = bg.overlayColor;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Pattern overlay
  if (bg.pattern !== "none" && bg.patternOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = bg.patternOpacity;

    if (bg.pattern === "radial-glow") {
      const grad = ctx.createRadialGradient(
        width * 0.75,
        height * 0.25,
        0,
        width * 0.75,
        height * 0.25,
        width * 0.55
      );
      grad.addColorStop(0, bg.patternColor);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (bg.pattern === "grid") {
      ctx.strokeStyle = bg.patternColor;
      ctx.lineWidth = 1;
      for (let x = 0; x <= width; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (bg.pattern === "dots") {
      ctx.fillStyle = bg.patternColor;
      for (let x = 2; x < width; x += 28) {
        for (let y = 2; y < height; y += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (bg.pattern === "diagonal") {
      ctx.strokeStyle = bg.patternColor;
      ctx.lineWidth = 2;
      for (let i = -height; i < width + height; i += 34) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - height, height);
        ctx.stroke();
      }
    } else if (bg.pattern === "circuit") {
      ctx.strokeStyle = bg.patternColor;
      ctx.fillStyle = bg.patternColor;
      ctx.lineWidth = 1.2;
      for (let ox = 0; ox < width; ox += 96) {
        for (let oy = 0; oy < height; oy += 96) {
          ctx.beginPath();
          ctx.moveTo(ox, oy + 24);
          ctx.lineTo(ox + 36, oy + 24);
          ctx.lineTo(ox + 48, oy + 36);
          ctx.lineTo(ox + 96, oy + 36);
          ctx.moveTo(ox + 24, oy);
          ctx.lineTo(ox + 24, oy + 48);
          ctx.lineTo(ox + 36, oy + 60);
          ctx.lineTo(ox + 36, oy + 96);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ox + 36, oy + 24, 3, 0, Math.PI * 2);
          ctx.arc(ox + 36, oy + 60, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }
}

function drawShape(ctx: CanvasRenderingContext2D, layer: ShapeLayer) {
  const radius =
    layer.shapeKind === "circle" || layer.shapeKind === "pill"
      ? Math.min(layer.width, layer.height) / 2
      : layer.borderRadius;

  ctx.save();
  if (layer.shadow?.enabled) {
    ctx.shadowColor = layer.shadow.color;
    ctx.shadowBlur = layer.shadow.blur;
    ctx.shadowOffsetX = layer.shadow.offsetX;
    ctx.shadowOffsetY = layer.shadow.offsetY;
  }

  if (layer.useGradient && layer.gradient) {
    if (layer.gradient.kind === "radial") {
      const grad = ctx.createRadialGradient(
        layer.width / 2,
        layer.height / 2,
        0,
        layer.width / 2,
        layer.height / 2,
        Math.max(layer.width, layer.height) / 2
      );
      for (const s of layer.gradient.stops.slice().sort((a, b) => a.position - b.position)) {
        grad.addColorStop(Math.max(0, Math.min(1, s.position / 100)), s.color);
      }
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = createLinearGradient(
        ctx,
        layer.gradient.angle,
        0,
        0,
        layer.width,
        layer.height,
        layer.gradient.stops
      );
    }
  } else {
    ctx.fillStyle = layer.fill;
  }

  drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, radius);
  ctx.fill();
  ctx.restore();

  if (layer.shapeKind === "code-window") {
    ctx.save();
    drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, radius);
    ctx.clip();

    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.fillRect(0, 0, layer.width, 40);

    ctx.strokeStyle =
      layer.strokeColor !== "transparent" ? layer.strokeColor : "rgba(148,163,184,0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(layer.width, 40);
    ctx.stroke();

    const dots = [
      { x: 26, color: "#EF4444" },
      { x: 46, color: "#F59E0B" },
      { x: 66, color: "#10B981" },
    ];
    for (const d of dots) {
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, 20, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (layer.strokeWidth > 0 && layer.strokeColor !== "transparent") {
    ctx.save();
    ctx.strokeStyle = layer.strokeColor;
    ctx.lineWidth = layer.strokeWidth;
    drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, radius);
    ctx.stroke();
    ctx.restore();
  }
}

async function drawImageLayer(ctx: CanvasRenderingContext2D, layer: ImageLayer) {
  try {
    const img = await loadImage(layer.src);
    ctx.save();
    if (layer.shadow?.enabled) {
      ctx.shadowColor = layer.shadow.color;
      ctx.shadowBlur = layer.shadow.blur;
      ctx.shadowOffsetX = layer.shadow.offsetX;
      ctx.shadowOffsetY = layer.shadow.offsetY;
      ctx.fillStyle = "#000000";
      drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, layer.borderRadius);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, layer.borderRadius);
    ctx.clip();
    drawImageFitted(ctx, img, 0, 0, layer.width, layer.height, layer.fit);
    ctx.restore();

    if (layer.borderWidth > 0 && layer.borderColor !== "transparent") {
      ctx.save();
      ctx.strokeStyle = layer.borderColor;
      ctx.lineWidth = layer.borderWidth;
      drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, layer.borderRadius);
      ctx.stroke();
      ctx.restore();
    }
  } catch {
    // skip broken image cleanly
  }
}

function drawIconLayer(ctx: CanvasRenderingContext2D, layer: IconLayer) {
  const def = ICON_DEFS[layer.iconName] ?? ICON_DEFS.sparkles;

  ctx.save();
  ctx.fillStyle = layer.backgroundColor;
  drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, layer.borderRadius);
  ctx.fill();

  if (layer.borderWidth && layer.borderWidth > 0 && layer.borderColor) {
    ctx.strokeStyle = layer.borderColor;
    ctx.lineWidth = layer.borderWidth;
    ctx.stroke();
  }

  const innerW = Math.max(8, layer.width - layer.padding * 2);
  const innerH = Math.max(8, layer.height - layer.padding * 2);
  const scale = Math.min(innerW, innerH) / 24;

  ctx.translate(layer.padding + (innerW - 24 * scale) / 2, layer.padding + (innerH - 24 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = layer.color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const p of def.paths) {
    const path = new Path2D(p.d);
    ctx.stroke(path);
  }
  ctx.restore();
}

function measureSpacedTextWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  letterSpacing: number
): number {
  if (!letterSpacing) return ctx.measureText(text).width;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    total += ctx.measureText(text[i]).width;
    if (i < text.length - 1) total += letterSpacing;
  }
  return total;
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number
) {
  if (!letterSpacing) {
    ctx.fillText(text, x, y);
    return;
  }
  let cursor = x;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + letterSpacing;
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  content: string,
  maxWidth: number,
  letterSpacing: number
): string[] {
  const paragraphs = content.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para === "") {
      lines.push("");
      continue;
    }
    const words = para.split(/(\s+)/);
    let currentLine = "";

    for (const token of words) {
      const candidate = currentLine + token;
      if (
        currentLine.trim().length > 0 &&
        measureSpacedTextWidth(ctx, candidate.trimEnd(), letterSpacing) > maxWidth
      ) {
        lines.push(currentLine.trimEnd());
        currentLine = token.trimStart();
      } else {
        currentLine = candidate;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine.trimEnd());
    }
  }

  return lines;
}

function drawTextLayer(ctx: CanvasRenderingContext2D, layer: TextLayer) {
  const hasPillBg = Boolean(layer.backgroundColor && layer.backgroundColor !== "transparent");
  const padX = hasPillBg ? (layer.paddingX ?? 16) : 0;
  const padY = hasPillBg ? (layer.paddingY ?? 8) : 0;

  if (hasPillBg && layer.backgroundColor) {
    ctx.save();
    ctx.fillStyle = layer.backgroundColor;
    drawRoundedRectPath(ctx, 0, 0, layer.width, layer.height, layer.borderRadius ?? 8);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  const family = getCanvasFontFamily(layer.fontFamily);
  ctx.font = `${layer.fontWeight} ${layer.fontSize}px ${family}`;
  ctx.fillStyle = layer.color;
  ctx.textBaseline = "top";

  if (layer.shadow?.enabled) {
    ctx.shadowColor = layer.shadow.color;
    ctx.shadowBlur = layer.shadow.blur;
    ctx.shadowOffsetX = layer.shadow.offsetX;
    ctx.shadowOffsetY = layer.shadow.offsetY;
  }

  const contentWidth = Math.max(10, layer.width - padX * 2);
  const lines = wrapTextLines(ctx, layer.content, contentWidth, layer.letterSpacing);
  const lineHeightPx = layer.fontSize * layer.lineHeight;
  const totalTextHeight = lines.length * lineHeightPx;

  let startY = padY + (lineHeightPx - layer.fontSize) / 2;
  if (hasPillBg) {
    startY = Math.max(padY, (layer.height - totalTextHeight) / 2 + (lineHeightPx - layer.fontSize) / 2);
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineWidth = measureSpacedTextWidth(ctx, line, layer.letterSpacing);
    let drawX = padX;
    if (layer.textAlign === "center") {
      drawX = padX + (contentWidth - lineWidth) / 2;
    } else if (layer.textAlign === "right") {
      drawX = padX + contentWidth - lineWidth;
    }
    const drawY = startY + i * lineHeightPx;
    drawSpacedText(ctx, line, drawX, drawY, layer.letterSpacing);
  }

  ctx.restore();
}

async function drawLayer(ctx: CanvasRenderingContext2D, layer: OGLayer) {
  if (!layer.visible || layer.opacity <= 0) return;

  ctx.save();
  ctx.globalAlpha = layer.opacity;
  if (layer.rotation) {
    const cx = layer.x + layer.width / 2;
    const cy = layer.y + layer.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.translate(-layer.width / 2, -layer.height / 2);
  } else {
    ctx.translate(layer.x, layer.y);
  }

  if (layer.type === "shape") {
    drawShape(ctx, layer);
  } else if (layer.type === "image") {
    await drawImageLayer(ctx, layer);
  } else if (layer.type === "icon") {
    drawIconLayer(ctx, layer);
  } else if (layer.type === "text") {
    drawTextLayer(ctx, layer);
  }

  ctx.restore();
}

export async function renderDocumentToCanvas(doc: OGDocument): Promise<HTMLCanvasElement> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = doc.width;
  canvas.height = doc.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }

  await drawBackground(ctx, doc.background, doc.width, doc.height);

  for (const layer of doc.layers) {
    await drawLayer(ctx, layer);
  }

  return canvas;
}

export async function exportDocumentBlob(
  doc: OGDocument,
  format: "png" | "jpeg",
  quality = 0.94
): Promise<Blob> {
  const canvas = await renderDocumentToCanvas(doc);
  const pngDataUrl = canvas.toDataURL("image/png");

  // Try Sharp-backed server optimization endpoint first for exact 1200x630 & crisp output
  try {
    const response = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageDataUrl: pngDataUrl,
        format,
        quality: Math.round(quality * 100),
      }),
    });
    if (response.ok) {
      return await response.blob();
    }
  } catch {
    // Fallback cleanly to client-side Canvas blob
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Canvas export failed to produce a file."));
          return;
        }
        resolve(blob);
      },
      format === "jpeg" ? "image/jpeg" : "image/png",
      quality
    );
  });
}
