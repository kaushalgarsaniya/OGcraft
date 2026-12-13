import React from "react";
import Link from "next/link";
import { OGCraftWordmark } from "@/components/brand-logo";

export function Footer() {
  return (
    <footer className="bg-(--bg-secondary)/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              aria-label="OGCraft Home"
              className="inline-flex items-center text-text-main"
            >
              <OGCraftWordmark className="h-8 w-auto" />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-text-muted">
              Design. Generate. Share. Create crisp 1200×630 Open Graph images for portfolios,
              blogs, documentation, GitHub repositories, and SaaS products — no signup required.
            </p>
            <p className="mt-3 text-xs text-(--text-subtle)">
              Session-local editing: drafts and uploaded images stay in your browser session and are
              not stored permanently on our servers.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-main">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-text-muted">
              <li>
                <Link href="/create" className="hover:text-text-main transition-colors">
                  AI Studio
                </Link>
              </li>
              <li>
                <Link href="/editor" className="hover:text-text-main transition-colors">
                  Visual Editor
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-text-main transition-colors">
                  Template Gallery
                </Link>
              </li>
              <li>
                <Link href="/tools" className="hover:text-text-main transition-colors">
                  OG Metadata Tools
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-main">
              Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-text-muted">
              <li>
                <Link href="/about" className="hover:text-text-main transition-colors">
                  About OGCraft
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-text-main transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-text-main transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 pt-6 text-xs text-(--text-subtle) sm:flex-row sm:items-center">
          <p>© 2026 OGCraft. Built for developers and indie hackers.</p>
          <p>Standard export: 1200 × 630 px (PNG / JPEG) • Zero watermarks</p>
        </div>
      </div>
    </footer>
  );
}
