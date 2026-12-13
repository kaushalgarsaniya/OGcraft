"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { OGTemplate } from "@/types/og";
import { cloneDocument } from "@/lib/templates";
import { saveActiveDocument } from "@/lib/storage";
import { OGDocumentRenderer } from "@/components/og-document-renderer";
import { ArrowRight, Eye, X } from "lucide-react";

export function TemplateCard({ template }: { template: OGTemplate }) {
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) {
        setScale(el.clientWidth / template.document.width);
      }
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [template.document.width]);

  const handleUseTemplate = () => {
    const doc = cloneDocument(template.document);
    saveActiveDocument(doc);
    router.push(`/editor?template=${encodeURIComponent(template.id)}`);
  };

  return (
    <>
      <div className="group flex flex-col overflow-hidden rounded-2xl border border-border-main bg-bg-card transition-all hover:border-[#D9551E]/70 hover:shadow-lg">
        <div className="relative overflow-hidden border-b border-border-main bg-[#07080D]">
          <div
            ref={boxRef}
            className="w-full"
            style={{ height: `${template.document.height * scale}px` }}
          >
            <OGDocumentRenderer document={template.document} scale={scale} />
          </div>

          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-950/65 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-500 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-white hover:border-white"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={handleUseTemplate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9551E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B94414]"
            >
              <span>Use Template</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-text-main">
                {template.name}
              </h3>
              <span className="rounded-md border border-border-main bg-bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-[#10B981]">
                {template.category}
              </span>
            </div>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-text-muted">
              {template.description}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between pt-2 border-t border-border-main">
            <span className="font-mono text-[11px] text-(--text-subtle)">
              1200 × 630
            </span>
            <button
              type="button"
              onClick={handleUseTemplate}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D9551E] hover:text-[#10B981] transition-colors"
            >
              <span>Edit in Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${template.name}`}
        >
          <div className="w-full max-w-4xl rounded-2xl border border-border-main bg-bg-secondary p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-text-main">
                  {template.name}
                </h3>
                <p className="text-xs text-text-muted">{template.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close template preview"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-main text-text-muted hover:text-text-main"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-border-main bg-[#07080D]">
              <ModalPreviewBox doc={template.document} />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {template.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-bg-card px-2 py-0.5 font-mono text-[11px] text-text-muted"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={handleUseTemplate}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D9551E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B94414]"
              >
                <span>Use This Template</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ModalPreviewBox({ doc }: { doc: OGTemplate["document"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setScale(el.clientWidth / doc.width);
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [doc.width]);

  return (
    <div ref={ref} className="w-full" style={{ height: `${doc.height * scale}px` }}>
      <OGDocumentRenderer document={doc} scale={scale} />
    </div>
  );
}
