"use client";

import React, { useEffect, useRef, useState } from "react";
import type { OGDocument } from "@/types/og";
import { OGDocumentRenderer } from "@/components/og-document-renderer";
import { Info, X as CloseIcon, MessageSquare, Share2, ThumbsUp, Repeat2, Heart } from "lucide-react";

type Platform = "x" | "linkedin" | "facebook" | "discord";

interface SocialPreviewProps {
  document: OGDocument;
  siteTitle?: string;
  siteDescription?: string;
  siteUrl?: string;
}

export function SocialPreviewPanel({
  document: doc,
  siteTitle,
  siteDescription,
  siteUrl = "https://yourproject.dev",
}: SocialPreviewProps) {
  const [platform, setPlatform] = useState<Platform>("x");

  const displayTitle = siteTitle?.trim() || doc.title || "Your Website Title";
  const displayDesc =
    siteDescription?.trim() ||
    "Create stunning Open Graph images for your portfolio, projects, and products.";
  const hostname = (() => {
    try {
      return new URL(siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`).hostname;
    } catch {
      return "yourproject.dev";
    }
  })();

  const platforms: { id: Platform; label: string }[] = [
    { id: "x", label: "X (Twitter)" },
    { id: "linkedin", label: "LinkedIn" },
    { id: "facebook", label: "Facebook" },
    { id: "discord", label: "Discord" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap rounded-xl border border-border-main bg-bg-primary p-1">
          {platforms.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlatform(p.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                platform === p.id
                  ? "bg-[#D9551E] text-white"
                  : "text-text-muted hover:text-text-main"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-(--text-subtle)">1200 × 630 (1.91:1)</span>
      </div>

      {/* Platform Mockups */}
      <div className="rounded-2xl border border-border-main bg-bg-primary p-4 sm:p-6">
        {platform === "x" && (
          <div className="mx-auto max-w-130 rounded-2xl border border-[#2F3336] bg-black p-4 text-[#E7E9EA]">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-[#D9551E]" />
              <div>
                <div className="text-sm font-bold leading-tight">Developer Builder</div>
                <div className="text-xs text-[#71767B]">@builder • Just now</div>
              </div>
            </div>
            <p className="mb-3 text-sm leading-snug">
              Just shipped our latest release! Check out the full documentation and live demo:
            </p>
            <div className="overflow-hidden rounded-2xl border border-[#2F3336]">
              <div className="relative aspect-[1200/630] w-full overflow-hidden bg-[#07080D]">
                <ScaledOGPreview doc={doc} />
              </div>
              <div className="border-t border-[#2F3336] bg-black px-3.5 py-2.5">
                <div className="text-xs text-[#71767B]">{hostname}</div>
                <div className="truncate text-sm font-semibold text-[#E7E9EA]">{displayTitle}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between px-2 text-xs text-[#71767B]">
              <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> 12</span>
              <span className="flex items-center gap-1"><Repeat2 className="h-3.5 w-3.5" /> 28</span>
              <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> 194</span>
              <span className="flex items-center gap-1"><Share2 className="h-3.5 w-3.5" /></span>
            </div>
          </div>
        )}

        {platform === "linkedin" && (
          <div className="mx-auto max-w-130 rounded-xl border border-[#38434F] bg-[#1B1F23] text-[#E9ECEF]">
            <div className="p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full bg-[#D9551E]" />
                <div>
                  <div className="text-sm font-semibold">Alex Rivera</div>
                  <div className="text-xs text-[#A9B3BD]">Software Engineer • 1st • 1h</div>
                </div>
              </div>
              <p className="mt-2.5 text-sm text-[#E9ECEF]">
                Excited to share what we have been building this week. Feedback welcome!
              </p>
            </div>
            <div className="border-y border-[#38434F] bg-[#242A30]">
              <div className="relative aspect-[1200/630] w-full overflow-hidden">
                <ScaledOGPreview doc={doc} />
              </div>
              <div className="px-3.5 py-2.5">
                <div className="truncate text-sm font-semibold text-white">{displayTitle}</div>
                <div className="mt-0.5 truncate text-xs text-[#A9B3BD]">
                  {hostname} • {displayDesc}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-around py-2 text-xs text-[#A9B3BD]">
              <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" /> Like</span>
              <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> Comment</span>
              <span className="flex items-center gap-1"><Repeat2 className="h-3.5 w-3.5" /> Repost</span>
            </div>
          </div>
        )}

        {platform === "facebook" && (
          <div className="mx-auto max-w-130 rounded-xl border border-[#3E4042] bg-[#242526] text-[#E4E6EB]">
            <div className="p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-[#D9551E]" />
                <div>
                  <div className="text-sm font-semibold">OGCraft Creator</div>
                  <div className="text-xs text-[#B0B3B8]">Just now • Public</div>
                </div>
              </div>
            </div>
            <div className="bg-[#3A3B3C]">
              <div className="relative aspect-[1200/630] w-full overflow-hidden">
                <ScaledOGPreview doc={doc} />
              </div>
              <div className="border-t border-[#3E4042] px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-wide text-[#B0B3B8]">{hostname}</div>
                <div className="mt-0.5 truncate text-base font-semibold text-[#E4E6EB]">
                  {displayTitle}
                </div>
                <div className="mt-0.5 truncate text-xs text-[#B0B3B8]">{displayDesc}</div>
              </div>
            </div>
          </div>
        )}

        {platform === "discord" && (
          <div className="mx-auto max-w-130 rounded-xl bg-[#313338] p-4 text-[#DBDEE1]">
            <div className="mb-2 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-[#D9551E]" />
              <div className="text-sm font-semibold text-white">dev-builder</div>
              <span className="text-[11px] text-[#949BA4]">Today at 11:42 PM</span>
            </div>
            <div className="mb-2 text-xs text-[#00A8FC] underline">{siteUrl}</div>
            <div className="overflow-hidden rounded-md border-l-4 border-[#D9551E] bg-[#2B2D31] p-3">
              <div className="text-xs text-[#B5BAC1]">{hostname}</div>
              <div className="mt-1 text-sm font-semibold text-[#00A8FC]">{displayTitle}</div>
              <p className="mt-1 line-clamp-2 text-xs text-[#DBDEE1]">{displayDesc}</p>
              <div className="mt-3 overflow-hidden rounded-lg">
                <ScaledOGPreview doc={doc} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border-main bg-bg-card px-3.5 py-2.5 text-xs text-text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
        <p>
          Visual mockups are approximations of how platforms display shared links. Actual rendering,
          aspect-ratio cropping, and text truncation vary by client app, viewport, and platform cache.
        </p>
      </div>
    </div>
  );
}

function ScaledOGPreview({ doc }: { doc: OGDocument }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.35);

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
    <div ref={ref} className="w-full overflow-hidden" style={{ height: `${doc.height * scale}px` }}>
      <OGDocumentRenderer document={doc} scale={scale} />
    </div>
  );
}

export function SocialPreviewModal({
  open,
  onClose,
  document: doc,
}: {
  open: boolean;
  onClose: () => void;
  document: OGDocument;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Social Share Preview"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-main bg-bg-secondary p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-border-main pb-3">
          <div>
            <h2 className="text-lg font-semibold text-text-main">
              Social Share Preview
            </h2>
            <p className="text-xs text-text-muted">
              Inspect how your 1200×630 Open Graph card looks across social feeds.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-main text-text-muted hover:text-text-main"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <SocialPreviewPanel document={doc} />
      </div>
    </div>
  );
}
