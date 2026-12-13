import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "OGCraft privacy policy, temporary local data handling, and AI request disclosure.",
};

export default function PrivacyPage() {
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
              Privacy Policy
            </h1>
            <p className="mt-1 text-xs text-(--text-subtle)">
              Version 1.0 MVP • No Account Required
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-text-muted">
            <h2 className="text-base font-semibold text-text-main">
              1. Anonymous & No-Login Usage
            </h2>
            <p>
              OGCraft does not require registration, login, or email verification. We do not collect
              user account profiles or maintain a user database in v1.0.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-text-muted">
            <h2 className="text-base font-semibold text-text-main">
              2. Temporary Browser Storage & Uploaded Images
            </h2>
            <p>
              Your active visual editor document, theme preference, and metadata form drafts are
              stored locally in your browser&apos;s <code className="text-[#10B981]">localStorage</code>{" "}
              for convenience during your session. Uploaded logos and background images are encoded
              locally in your browser; we do not provide permanent cloud storage for anonymous
              sessions. Clearing browser storage removes your local draft.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-text-muted">
            <h2 className="text-base font-semibold text-text-main">
              3. Server-Side Export & AI Requests
            </h2>
            <p>
              When you export an image, your rendered 1200×630 image buffer may be processed
              ephemerally by our server image optimizer (Sharp) and returned directly as a file
              download without persistent storage. When you submit a prompt to AI Studio, the prompt
              and project details are transmitted securely from our backend to the configured AI
              provider (Google Gemini API) solely to generate your design response.
            </p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
