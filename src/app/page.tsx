import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HeroInteractivePreview } from "@/components/hero-interactive-preview";
import { TemplateMarquee } from "@/components/landing/template-marquee";
import { BentoShowcase } from "@/components/landing/bento-showcase";
import { FAQAccordion } from "@/components/landing/faq-accordion";
import { Reveal, SpotlightCard } from "@/components/motion/reveal";
import { TEMPLATES } from "@/lib/templates";
import {
  Sparkles,
  ArrowUpRight,
  Wand2,
  Sliders,
  Download,
  Share2,
  CheckCircle2,
  Zap,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* ARCHITECTURAL EDITORIAL HERO */}
        <section className="relative overflow-hidden">
          <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8">
            <div className="grid grid-cols-1 items-end gap-8 text-center lg:grid-cols-12 lg:text-left">
              <div className="lg:col-span-7">
                <Reveal delay={0}>
                  <h1 className="text-4xl font-bold uppercase tracking-tight text-text-main sm:text-5xl lg:text-[3.35rem] lg:leading-[1.04]">
                    Your Website Deserves a{" "}
                    <span className="text-[#D9551E]">Better First Impression.</span>
                  </h1>
                </Reveal>
              </div>

              <div className="lg:col-span-5">
                <Reveal delay={100}>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-text-muted sm:text-base lg:mx-0">
                    Create stunning Open Graph images for your portfolio, projects and products.
                    Generate with AI, customize visually and download instantly.
                  </p>
                </Reveal>

                <Reveal delay={180}>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                    <Link
                      href="/create"
                      className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-text-main px-5 py-2.5 text-xs font-semibold text-bg-primary transition-colors duration-200 hover:bg-[#D9551E] hover:text-white sm:text-sm"
                    >
                      <span>Create Your OG Image</span>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-bg-primary text-text-main transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-white group-hover:text-[#D9551E]">
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </Link>

                    <Link
                      href="/templates"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-(--border-strong) bg-bg-primary px-5 py-2.5 text-xs font-semibold text-text-main transition-colors hover:border-[#D9551E] sm:text-sm"
                    >
                      <span>Explore Templates</span>
                    </Link>
                  </div>
                </Reveal>
              </div>
            </div>

            {/* Wide Sculpted-Notch Hero Visual Stage */}
            <div className="mt-10 sm:mt-12">
              <Reveal delay={220}>
                <HeroInteractivePreview />
              </Reveal>
            </div>

            <Reveal delay={280}>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-xs text-text-muted sm:mt-12">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#D9551E]" />
                  1200 × 630 PNG &amp; JPEG
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#D9551E]" />
                  {TEMPLATES.length} Distinct Templates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#D9551E]" />
                  Zero Watermarks • No Login Required
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* WORKFLOW BEAM SECTION */}
        <section className="relative py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9551E]/25 bg-[#D9551E]/10 px-3.5 py-1 font-mono text-xs font-semibold text-[#D9551E]">
                  <Zap className="h-3.5 w-3.5" />
                  HOW IT WORKS
                </span>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-text-main sm:text-4xl">
                  From Prompt to Share-Ready in Seconds
                </h2>
                <p className="mt-3 text-sm text-text-muted sm:text-base">
                  No design tools, no login walls, no garbled AI typography.
                </p>
              </div>
            </Reveal>

            <div className="relative mt-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 left-[15%] right-[15%] hidden h-0.5 overflow-hidden bg-border-main md:block"
              >
                <div className="animate-beam h-full w-1/4 rounded-full bg-[#D9551E]" />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <Reveal delay={60}>
                  <SpotlightCard className="h-full p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D9551E] text-white">
                        <Wand2 className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-(--text-subtle)">
                        01
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-text-main">
                      Describe or Pick a Template
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-muted">
                      Prompt our AI Studio with your project title and aesthetic, or launch straight
                      from {TEMPLATES.length} developer-focused templates.
                    </p>
                  </SpotlightCard>
                </Reveal>

                <Reveal delay={160}>
                  <SpotlightCard className="h-full p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-text-main text-bg-primary">
                        <Sliders className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-(--text-subtle)">
                        02
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-text-main">
                      Refine Every Layer Visually
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-muted">
                      Drag, resize, align with snap guides, tweak fonts, gradients, patterns, code
                      windows, and uploaded logos with 40-step undo/redo.
                    </p>
                  </SpotlightCard>
                </Reveal>

                <Reveal delay={260}>
                  <SpotlightCard className="h-full p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D9551E]/12 text-[#D9551E]">
                        <Download className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-(--text-subtle)">
                        03
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-text-main">
                      Export 1200×630 &amp; Meta Tags
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-muted">
                      Preview X, LinkedIn, Facebook, and Discord mockups, download crisp PNG/JPEG,
                      and copy ready-to-paste Next.js or HTML tags.
                    </p>
                  </SpotlightCard>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* DUAL-ROW TEMPLATE MARQUEE SHOWCASE */}
        <section className="relative py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D9551E]">
                  Template Gallery
                </span>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-main sm:text-4xl">
                  {TEMPLATES.length} Distinct Developer-Grade Designs
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm text-text-muted sm:text-base">
                  Hover any card to pause, or click to jump straight into the Visual Editor.
                </p>
                <div className="mt-6 flex justify-center">
                  <Link
                    href="/templates"
                    className="inline-flex items-center gap-2 rounded-full border border-(--border-strong) bg-bg-primary px-5 py-2.5 text-sm font-semibold text-text-main transition-all hover:border-[#D9551E]"
                  >
                    <span>Browse Full Gallery</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mt-12">
            <TemplateMarquee />
          </div>
        </section>

        {/* INTERACTIVE BENTO CAPABILITIES */}
        <section className="relative py-20 sm:py-24">
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D9551E]">
                  Studio Capabilities
                </span>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-main sm:text-4xl">
                  Built Like a Real Design &amp; Developer Suite
                </h2>
                <p className="mt-3 text-sm text-text-muted sm:text-base">
                  Every piece of OGCraft is interactive — test the live prompt terminal, layer
                  stack, social card switcher, and code exporter below.
                </p>
              </div>
            </Reveal>

            <div className="mt-12">
              <BentoShowcase />
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="text-center">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D9551E]">
                  FAQ
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-main">
                  Frequently Asked Questions
                </h2>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="mt-10">
                <FAQAccordion />
              </div>
            </Reveal>
          </div>
        </section>

        {/* FINAL SOLID ARCHITECTURAL CTA */}
        <section className="pb-24 pt-6">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="relative overflow-hidden rounded-[32px] bg-[#163844] px-6 py-14 text-center text-white shadow-[0_30px_80px_-24px_rgba(22,56,68,0.38)] transition-colors duration-200 dark:bg-white dark:text-[#111111] sm:px-14">
                <div className="relative">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-xs text-zinc-200 dark:border-black/15 dark:bg-black/5 dark:text-zinc-700">
                    <Sparkles className="h-3.5 w-3.5 text-[#D9551E]" />
                    Free • No Account • 1200×630
                  </span>

                  <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                    Ready to Ship a Sharper Social Preview?
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-300 dark:text-zinc-600 sm:text-base">
                    Start from an AI concept or customize any template in seconds — zero
                    watermarks, instant PNG &amp; JPEG download.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                    <Link
                      href="/create"
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D9551E] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:scale-103 hover:bg-[#B94414]"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Start Creating Free</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/tools"
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/10 dark:border-black/20 dark:bg-black/5 dark:text-[#111111] dark:hover:border-[#D9551E]"
                    >
                      <Share2 className="h-4 w-4 text-[#D9551E]" />
                      <span>Generate Meta Tags</span>
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
