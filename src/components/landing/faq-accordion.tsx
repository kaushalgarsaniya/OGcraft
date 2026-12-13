"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Do I need an account or credit card to use OGCraft?",
    a: "No. OGCraft v1.0 is completely free and requires zero signup, login, or email verification. Open a template or AI Studio, customize your card, and download your 1200×630 PNG or JPEG immediately.",
  },
  {
    q: "How are my drafts and uploaded logos stored?",
    a: "Your active canvas state and uploaded images remain locally inside your browser session (localStorage). We do not promise permanent cloud storage for anonymous sessions, so remember to export your final image and metadata.",
  },
  {
    q: "What happens if AI image generation credentials are not configured?",
    a: "OGCraft separates AI artwork generation from our visual rendering engine. If a Gemini API key is missing or a raster image model hits quota limits, Gemini reasoning + AI vector artwork and all 12+ templates continue working smoothly.",
  },
  {
    q: "What dimensions and formats are exported?",
    a: "Exports are rendered at the standard Open Graph size of 1200 × 630 pixels in crisp PNG or JPEG with zero watermarks, preserving exact typography, alignment, and custom logos.",
  },
];

export function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
              isOpen
                ? "border-[#D9551E]/40 bg-bg-card shadow-[0_10px_30px_-18px_rgba(217,85,30,0.2)]"
                : "border-border-main bg-(--bg-secondary)/90 hover:border-(--border-strong)"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-sm font-semibold text-text-main sm:text-base">
                {item.q}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-text-muted transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-[#D9551E]" : ""
                }`}
              />
            </button>
            <div
              className="grid transition-all duration-300 ease-out"
              style={{
                gridTemplateRows: isOpen ? "1fr" : "0fr",
              }}
            >
              <div className="overflow-hidden">
                <p className="border-t border-border-main px-5 py-4 text-sm leading-relaxed text-text-muted">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
