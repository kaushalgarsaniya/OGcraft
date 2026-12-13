import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

const MAX_PAYLOAD_BYTES = 12 * 1024 * 1024; // 12 MB safety cap

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") ?? "0");
    if (contentLength > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Export payload exceeds 12MB limit." },
        { status: 413 }
      );
    }

    const body = (await req.json()) as {
      imageDataUrl?: string;
      format?: "png" | "jpeg";
      quality?: number;
    };

    const { imageDataUrl, format = "png", quality = 94 } = body;

    if (!imageDataUrl || typeof imageDataUrl !== "string") {
      return NextResponse.json({ error: "Missing image data." }, { status: 400 });
    }

    const match = imageDataUrl.match(/^data:image\/(png|jpeg|webp);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: "Invalid image data URI." }, { status: 400 });
    }

    const inputBuffer = Buffer.from(match[2], "base64");
    const safeQuality = Math.max(60, Math.min(100, Number(quality) || 94));

    const pipeline = sharp(inputBuffer).resize(1200, 630, {
      fit: "fill",
    });

    if (format === "jpeg") {
      const output = await pipeline
        .flatten({ background: "#0B1020" })
        .jpeg({ quality: safeQuality, mozjpeg: true })
        .toBuffer();

      return new NextResponse(new Uint8Array(output), {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          "Content-Disposition": 'attachment; filename="ogcraft-1200x630.jpg"',
          "Cache-Control": "no-store",
        },
      });
    }

    const output = await pipeline
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toBuffer();

    return new NextResponse(new Uint8Array(output), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": 'attachment; filename="ogcraft-1200x630.png"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("OGCraft /api/export error:", err);
    return NextResponse.json(
      { error: "Failed to process export image." },
      { status: 500 }
    );
  }
}
