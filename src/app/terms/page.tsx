import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for using OGCraft templates, visual editor, and AI generation tools.",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 py-14">
        <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="pb-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#10B981]">
              Legal
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-text-main">
              Terms of Service
            </h1>
            <p className="mt-1 text-xs text-(--text-subtle)">
              Version 1.0 MVP
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-text-muted">
            <h2 className="text-base font-semibold text-text-main">
              1. Acceptable Use
            </h2>
            <p>
              OGCraft is provided free of charge for creating Open Graph images and metadata for
              websites, portfolios, documentation, open-source repositories, and software products.
              You are responsible for ensuring that uploaded logos, images, and text do not infringe
              third-party copyrights or trademarks.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-text-muted">
            <h2 className="text-base font-semibold text-text-main">
              2. Ownership of Exports
            </h2>
            <p>
              You retain full rights to the Open Graph images and metadata snippets you compose and
              export using OGCraft. Exported files include no OGCraft watermarks.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-text-muted">
            <h2 className="text-base font-semibold text-text-main">
              3. Availability & AI Limits
            </h2>
            <p>
              AI generation endpoints are subject to rate limits and third-party model availability.
              OGCraft is provided &quot;as is&quot; without warranties of uninterrupted uptime or
              permanent retention of browser-session drafts.
            </p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
