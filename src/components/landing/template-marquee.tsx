"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATES, cloneDocument } from "@/lib/templates";
import { saveActiveDocument } from "@/lib/storage";
import { OGDocumentRenderer } from "@/components/og-document-renderer";
import type { OGTemplate } from "@/types/og";
import { ArrowUpRight } from "lucide-react";

function MarqueeTile({ template }: { template: OGTemplate }) {
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(340 / template.document.width);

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

  const handleOpen = () => {
    saveActiveDocument(cloneDocument(template.document));
    router.push(`/editor?template=${encodeURIComponent(template.id)}`);
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      className="group relative w-64 shrink-0 overflow-hidden rounded-3xl border border-border-main bg-bg-card text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D9551E]/60 hover:shadow-[0_20px_45px_-18px_rgba(217,85,30,0.3)] sm:w-78 md:w-85"
    >
      <div
        ref={boxRef}
        className="relative w-full overflow-hidden bg-[#0B1020]"
        style={{ height: `${template.document.height * scale}px` }}
      >
        <OGDocumentRenderer document={template.document} scale={scale} />
        <div className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#141312] shadow-lg">
            <span>Customize</span>
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#D9551E] text-white">
              <ArrowUpRight className="h-3 w-3" />
            </span>
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <span className="truncate text-xs font-semibold text-text-main">
          {template.name}
        </span>
        <span className="shrink-0 rounded-full bg-bg-elevated px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#D9551E]">
          {template.category}
        </span>
      </div>
    </button>
  );
}

export function TemplateMarquee() {
  const rowOne = TEMPLATES.slice(0, 6);
  const rowTwo = TEMPLATES.slice(6, 12);

  return (
    <div className="marquee-group relative space-y-5 overflow-hidden py-2">
      <div className="flex w-max gap-4 sm:gap-5 animate-marquee-left">
        {[...rowOne, ...rowOne].map((tpl, idx) => (
          <MarqueeTile key={`r1-${tpl.id}-${idx}`} template={tpl} />
        ))}
      </div>

      <div className="flex w-max gap-4 sm:gap-5 animate-marquee-right">
        {[...rowTwo, ...rowTwo].map((tpl, idx) => (
          <MarqueeTile key={`r2-${tpl.id}-${idx}`} template={tpl} />
        ))}
      </div>
    </div>
  );
}
