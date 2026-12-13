"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AIPanel } from "@/components/editor/ai-panel";
import { OGDocumentRenderer } from "@/components/og-document-renderer";
import { SocialPreviewPanel } from "@/components/social-preview";
import { TEMPLATES, cloneDocument } from "@/lib/templates";
import { saveActiveDocument } from "@/lib/storage";
import { exportDocumentBlob } from "@/lib/render-canvas";
import type { OGDocument } from "@/types/og";
import {
  ArrowRight,
  Download,
  Eye,
  LayoutTemplate,
  Loader2,
  Sliders,
  Sparkles,
} from "lucide-react";

export default function CreatePage() {
  const router = useRouter();
  const [previewDoc, setPreviewDoc] = useState<OGDocument>(() =>
    cloneDocument(TEMPLATES[6].document)
  );
  const [wasGenerated, setWasGenerated] = useState(false);
  const [tab, setTab] = useState<"canvas" | "social">("canvas");
  const [exporting, setExporting] = useState<"png" | "jpeg" | null>(null);

  const previewRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) {
        setScale(el.clientWidth / previewDoc.width);
      }
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [previewDoc.width]);

  const handleOpenInEditor = () => {
    saveActiveDocument(previewDoc);
    router.push("/editor");
  };

  const handleDownload = async (format: "png" | "jpeg") => {
    setExporting(format);
    try {
      const blob = await exportDocumentBlob(previewDoc, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ogcraft-studio-1200x630.${format === "jpeg" ? "jpg" : "png"}`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 pb-2 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                <Sparkles className="h-3.5 w-3.5 text-[#D9551E]" />
                AI OG Studio
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text-main">
                Generate Your Open Graph Image
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-text-muted">
                Describe your website or product below. OGCraft composes an editable 1200×630
                design preserving your exact copy and logo — ready to refine in the Visual Editor.
              </p>
            </div>

            <Link
              href="/templates"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-border-main bg-bg-secondary px-4 py-2.5 text-xs font-semibold text-text-main hover:border-[#D9551E]"
            >
              <LayoutTemplate className="h-4 w-4 text-[#D9551E]" />
              <span>Browse Templates Instead</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Prompt & Parameters Form */}
            <div className="min-w-0 rounded-2xl border border-border-main bg-bg-secondary p-5 sm:p-6 lg:col-span-5">
              <AIPanel
                onGenerated={(generatedDoc) => {
                  setPreviewDoc(generatedDoc);
                  setWasGenerated(true);
                  saveActiveDocument(generatedDoc);
                  setTab("canvas");
                }}
              />
            </div>

            {/* Right Live Canvas + Social Preview */}
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <div className="rounded-2xl border border-border-main bg-bg-secondary p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border-main pb-3">
                  <div className="flex items-center gap-1 rounded-xl border border-border-main bg-bg-primary p-1">
                    <button
                      type="button"
                      onClick={() => setTab("canvas")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                        tab === "canvas"
                          ? "bg-[#D9551E] text-white"
                          : "text-text-muted hover:text-text-main"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{wasGenerated ? "AI Result" : "Live Preview"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("social")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                        tab === "social"
                          ? "bg-[#D9551E] text-white"
                          : "text-text-muted hover:text-text-main"
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Social Mockups</span>
                    </button>
                  </div>

                  <span className="font-mono text-xs text-(--text-subtle)">
                    1200 × 630 px
                  </span>
                </div>

                {tab === "canvas" ? (
                  <div
                    ref={previewRef}
                    className="w-full overflow-hidden rounded-xl border border-border-main bg-[#07080D]"
                    style={{ height: `${previewDoc.height * scale}px` }}
                  >
                    <OGDocumentRenderer document={previewDoc} scale={scale} />
                  </div>
                ) : (
                  <SocialPreviewPanel document={previewDoc} />
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-4">
                  <button
                    type="button"
                    onClick={handleOpenInEditor}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#D9551E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B94414]"
                  >
                    <Sliders className="h-4 w-4" />
                    <span>Open in Visual Editor</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownload("png")}
                      disabled={exporting !== null}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border-main bg-bg-card px-4 py-2.5 text-xs font-semibold text-text-main hover:border-[#10B981] disabled:opacity-60"
                    >
                      {exporting === "png" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5 text-[#10B981]" />
                      )}
                      <span>Download PNG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload("jpeg")}
                      disabled={exporting !== null}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border-main bg-bg-card px-4 py-2.5 text-xs font-semibold text-text-main hover:border-[#10B981] disabled:opacity-60"
                    >
                      {exporting === "jpeg" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5 text-[#10B981]" />
                      )}
                      <span>JPEG</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border-main bg-bg-card p-4 text-xs text-text-muted">
                Temporary session note: your generated composition and uploaded logo are held
                locally in browser storage during your session so you can continue editing without
                creating an account.
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
