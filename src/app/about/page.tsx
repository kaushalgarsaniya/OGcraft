import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ArrowRight, Layers, Sparkles, ShieldCheck, Code2 } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about OGCraft, our mission to make professional Open Graph image creation accessible to every developer.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            About OGCraft
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl">
            Making Professional Open Graph Design Effortless for Every Developer
          </h1>
          <p className="mt-4 text-base leading-relaxed text-text-muted">
            Every time you share a GitHub repository, technical blog post, portfolio, or SaaS
            launch link on X, LinkedIn, Discord, or Facebook, your Open Graph image is the first
            impression people see. OGCraft eliminates the friction of firing up complex design
            tools just to ship a clean 1200×630 social card.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-border-main bg-bg-secondary p-6">
              <Sparkles className="h-6 w-6 text-[#D9551E]" />
              <h2 className="mt-3 text-lg font-semibold text-text-main">
                AI Reasoning + Accurate Canvas Text
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Instead of letting raw image models misspell your project name, OGCraft pairs AI
                design reasoning with a structured Canvas/SVG layer engine so every headline,
                badge, and logo stays razor sharp.
              </p>
            </div>

            <div className="rounded-2xl border border-border-main bg-bg-secondary p-6">
              <Layers className="h-6 w-6 text-[#10B981]" />
              <h2 className="mt-3 text-lg font-semibold text-text-main">
                No Login Wall
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Start designing immediately with zero registration. Active canvases and uploaded
                assets live locally in your browser session and export directly at 1200×630 without
                watermarks.
              </p>
            </div>

            <div className="rounded-2xl border border-border-main bg-bg-secondary p-6">
              <Code2 className="h-6 w-6 text-emerald-400" />
              <h2 className="mt-3 text-lg font-semibold text-text-main">
                Complete Developer Workflow
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Go beyond the image itself with platform preview mockups and ready-to-paste HTML,
                Next.js App Router, and React metadata snippets.
              </p>
            </div>

            <div className="rounded-2xl border border-border-main bg-bg-secondary p-6">
              <ShieldCheck className="h-6 w-6 text-amber-400" />
              <h2 className="mt-3 text-lg font-semibold text-text-main">
                Resilient & Modular Architecture
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Even if external AI providers are unconfigured or rate-limited, all 12+ templates,
                custom uploads, visual layer tools, and PNG/JPEG exports remain 100% functional.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D9551E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B94414]"
            >
              <span>Launch AI Studio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 rounded-xl border border-border-main bg-bg-secondary px-5 py-3 text-sm font-semibold text-text-main hover:border-[#10B981]"
            >
              <span>Open Visual Editor</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
