import { NextResponse } from "next/server";

export async function GET() {
  const configured = Boolean(
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim()
  );
  const reasoningModel = process.env.GEMINI_REASONING_MODEL?.trim() || "gemini-2.5-flash";
  const imageModel = process.env.GEMINI_IMAGE_MODEL?.trim() || null;

  return NextResponse.json({
    configured,
    reasoningModel,
    imageModel,
  });
}
