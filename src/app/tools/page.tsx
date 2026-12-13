"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SocialPreviewPanel } from "@/components/social-preview";
import { TEMPLATES, cloneDocument } from "@/lib/templates";
import { loadActiveDocument, loadMetadataDraft, saveMetadataDraft } from "@/lib/storage";
import type { OGDocument, OGMetadataInput } from "@/types/og";
import { Check, Code2, Copy } from "lucide-react";

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeJsString(value: string): string {
  return JSON.stringify(value);
}

const DEFAULT_META: OGMetadataInput = {
  title: "My Developer Portfolio",
  description: "Full-stack engineer building resilient cloud infrastructure and React tools.",
  url: "https://alexrivera.dev",
  imageUrl: "https://alexrivera.dev/og-image.png",
  siteName: "Alex Rivera",
  type: "website",
  twitterCard: "summary_large_image",
  twitterHandle: "@alexrivera",
};

export default function ToolsPage() {
  const [meta, setMeta] = useState<OGMetadataInput>(DEFAULT_META);
  const [doc, setDoc] = useState<OGDocument>(() => cloneDocument(TEMPLATES[0].document));
  const [codeTab, setCodeTab] = useState<"html" | "nextjs" | "react">("html");
  const [copied, setCopied] = useState(false);
  const hydratedRef = React.useRef(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const savedMeta = loadMetadataDraft();
      const savedDoc = loadActiveDocument();
      hydratedRef.current = true;
      if (savedMeta) setMeta(savedMeta);
      if (savedDoc) {
        setDoc(savedDoc);
        if (!savedMeta) {
          setMeta((prev) => ({
            ...prev,
            title: savedDoc.title || prev.title,
          }));
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveMetadataDraft(meta);
  }, [meta]);

  const htmlSnippet = useMemo(() => {
    const t = escapeHtmlAttr(meta.title);
    const d = escapeHtmlAttr(meta.description);
    const u = escapeHtmlAttr(meta.url);
    const img = escapeHtmlAttr(meta.imageUrl);
    const site = escapeHtmlAttr(meta.siteName);
    const twHandle = escapeHtmlAttr(meta.twitterHandle);

    const lines = [
      `<!-- Primary Meta Tags -->`,
      `<title>${escapeHtmlAttr(meta.title)}</title>`,
      `<meta name="description" content="${d}" />`,
      ``,
      `<!-- Open Graph / Facebook / LinkedIn / Discord -->`,
      `<meta property="og:type" content="${escapeHtmlAttr(meta.type)}" />`,
      `<meta property="og:url" content="${u}" />`,
      `<meta property="og:title" content="${t}" />`,
      `<meta property="og:description" content="${d}" />`,
      `<meta property="og:image" content="${img}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      site ? `<meta property="og:site_name" content="${site}" />` : null,
      ``,
      `<!-- Twitter / X -->`,
      `<meta name="twitter:card" content="${escapeHtmlAttr(meta.twitterCard)}" />`,
      `<meta name="twitter:url" content="${u}" />`,
      `<meta name="twitter:title" content="${t}" />`,
      `<meta name="twitter:description" content="${d}" />`,
      `<meta name="twitter:image" content="${img}" />`,
      twHandle ? `<meta name="twitter:creator" content="${twHandle}" />` : null,
    ];
    return lines.filter((l) => l !== null).join("\n");
  }, [meta]);

  const nextjsSnippet = useMemo(() => {
    return `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: ${escapeJsString(meta.title)},
  description: ${escapeJsString(meta.description)},
  openGraph: {
    title: ${escapeJsString(meta.title)},
    description: ${escapeJsString(meta.description)},
    url: ${escapeJsString(meta.url)},
    siteName: ${escapeJsString(meta.siteName || meta.title)},
    type: ${escapeJsString(meta.type === "product" ? "website" : meta.type)},
    images: [
      {
        url: ${escapeJsString(meta.imageUrl)},
        width: 1200,
        height: 630,
        alt: ${escapeJsString(meta.title)},
      },
    ],
  },
  twitter: {
    card: ${escapeJsString(meta.twitterCard)},
    title: ${escapeJsString(meta.title)},
    description: ${escapeJsString(meta.description)},
    images: [${escapeJsString(meta.imageUrl)}],${
      meta.twitterHandle ? `\n    creator: ${escapeJsString(meta.twitterHandle)},` : ""
    }
  },
};`;
  }, [meta]);

  const reactSnippet = useMemo(() => {
    return `import { Helmet } from "react-helmet-async";

export function SeoHead() {
  return (
    <Helmet>
      <title>{${escapeJsString(meta.title)}}</title>
      <meta name="description" content={${escapeJsString(meta.description)}} />
      <meta property="og:type" content={${escapeJsString(meta.type)}} />
      <meta property="og:url" content={${escapeJsString(meta.url)}} />
      <meta property="og:title" content={${escapeJsString(meta.title)}} />
      <meta property="og:description" content={${escapeJsString(meta.description)}} />
      <meta property="og:image" content={${escapeJsString(meta.imageUrl)}} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content={${escapeJsString(meta.twitterCard)}} />
      <meta name="twitter:title" content={${escapeJsString(meta.title)}} />
      <meta name="twitter:description" content={${escapeJsString(meta.description)}} />
      <meta name="twitter:image" content={${escapeJsString(meta.imageUrl)}} />
    </Helmet>
  );
}`;
  }, [meta]);

  const activeCode =
    codeTab === "html"
      ? htmlSnippet
      : codeTab === "nextjs"
        ? nextjsSnippet
        : reactSnippet;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="pb-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Code2 className="h-4 w-4" />
              Developer Utilities
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text-main">
              Open Graph & Twitter/X Metadata Generator
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-text-muted">
              Enter your project details and hosted 1200×630 image URL to generate properly escaped
              HTML, Next.js App Router, and React metadata snippets alongside live social previews.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Form + Code Output */}
            <div className="min-w-0 space-y-6 lg:col-span-6">
              <div className="rounded-2xl border border-border-main bg-bg-secondary p-5 space-y-4">
                <h2 className="text-sm font-semibold text-text-main">
                  1. Project Metadata Details
                </h2>

                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">
                    Page Title (og:title)
                  </label>
                  <input
                    type="text"
                    value={meta.title}
                    onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                    className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-sm text-text-main outline-none focus:border-[#D9551E]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">
                    Description (og:description)
                  </label>
                  <textarea
                    rows={2}
                    value={meta.description}
                    onChange={(e) => setMeta({ ...meta, description: e.target.value })}
                    className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-sm text-text-main outline-none focus:border-[#D9551E]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">
                      Website URL (og:url)
                    </label>
                    <input
                      type="url"
                      value={meta.url}
                      onChange={(e) => setMeta({ ...meta, url: e.target.value })}
                      className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 font-mono text-xs text-text-main outline-none focus:border-[#D9551E]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">
                      Hosted OG Image URL (og:image)
                    </label>
                    <input
                      type="url"
                      value={meta.imageUrl}
                      onChange={(e) => setMeta({ ...meta, imageUrl: e.target.value })}
                      className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 font-mono text-xs text-text-main outline-none focus:border-[#D9551E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">
                      Site Name
                    </label>
                    <input
                      type="text"
                      value={meta.siteName}
                      onChange={(e) => setMeta({ ...meta, siteName: e.target.value })}
                      className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-xs text-text-main"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">
                      og:type
                    </label>
                    <select
                      value={meta.type}
                      onChange={(e) =>
                        setMeta({
                          ...meta,
                          type: e.target.value as OGMetadataInput["type"],
                        })
                      }
                      className="w-full rounded-lg border border-border-main bg-bg-primary px-2.5 py-2 text-xs text-text-main"
                    >
                      <option value="website">website</option>
                      <option value="article">article</option>
                      <option value="product">product</option>
                      <option value="profile">profile</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">
                      X / Twitter Handle
                    </label>
                    <input
                      type="text"
                      value={meta.twitterHandle}
                      onChange={(e) => setMeta({ ...meta, twitterHandle: e.target.value })}
                      placeholder="@handle"
                      className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 font-mono text-xs text-text-main"
                    />
                  </div>
                </div>
              </div>

              {/* Generated Code Block */}
              <div className="rounded-2xl border border-border-main bg-bg-secondary p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap rounded-xl border border-border-main bg-bg-primary p-1">
                    {(
                      [
                        { id: "html", label: "HTML" },
                        { id: "nextjs", label: "Next.js App Router" },
                        { id: "react", label: "React" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCodeTab(t.id)}
                        className={`rounded-lg px-3 py-1 text-xs font-medium ${
                          codeTab === t.id
                            ? "bg-[#D9551E] text-white"
                            : "text-text-muted hover:text-text-main"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-main bg-bg-card px-3 py-1.5 text-xs font-semibold text-text-main hover:border-[#10B981]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#10B981]" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="overflow-x-auto rounded-xl border border-border-main bg-[#070B14] p-4 font-mono text-xs leading-relaxed text-slate-200">
                  <code>{activeCode}</code>
                </pre>
              </div>
            </div>

            {/* Live Social Mockups */}
            <div className="min-w-0 lg:col-span-6">
              <div className="rounded-2xl border border-border-main bg-bg-secondary p-5">
                <h2 className="mb-4 text-sm font-semibold text-text-main">
                  2. Live Social Feed Mockups
                </h2>
                <SocialPreviewPanel
                  document={doc}
                  siteTitle={meta.title}
                  siteDescription={meta.description}
                  siteUrl={meta.url}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
