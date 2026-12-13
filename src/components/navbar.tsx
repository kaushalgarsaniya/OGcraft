"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sun, Moon, ArrowUpRight } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { OGCraftWordmark } from "@/components/brand-logo";

const LEFT_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/templates", label: "Templates" },
  { href: "/tools", label: "Tools" },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-(--bg-primary)/85 backdrop-blur-xl">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* Left Navigation Links (Desktop) + Mobile Wordmark */}
        <div className="flex items-center gap-1">
          <Link
            href="/"
            aria-label="OGCraft Home"
            className="inline-flex items-center text-text-main md:hidden"
          >
            <OGCraftWordmark className="h-6 w-auto sm:h-7" />
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {LEFT_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "bg-bg-elevated text-text-main"
                      : "text-text-muted hover:text-text-main"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center Aperture Wordmark Logo (Desktop Top-Center) */}
        <div className="hidden md:flex justify-center">
          <Link
            href="/"
            aria-label="OGCraft Home"
            className="inline-flex items-center px-2 py-1 text-text-main"
          >
            <OGCraftWordmark className="h-9 w-auto" />
          </Link>
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2.5">
          <Link
            href="/editor"
            className={`hidden md:inline-flex shrink-0 items-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              pathname.startsWith("/editor")
                ? "bg-bg-elevated text-text-main"
                : "text-text-muted hover:text-text-main"
            }`}
          >
            Editor
          </Link>

          <Link
            href="/create"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-text-main px-3.5 py-2 text-xs font-semibold text-bg-primary transition-colors duration-200 hover:bg-[#D9551E] hover:text-white sm:px-4 sm:text-sm"
          >
            <span className="sm:hidden">Create</span>
            <span className="hidden sm:inline">AI Studio</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-main bg-bg-secondary text-text-muted transition-colors hover:border-(--border-strong) hover:text-text-main"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-main bg-bg-secondary text-text-main md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="bg-(--bg-secondary)/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {[
              ...LEFT_LINKS,
              { href: "/create", label: "AI Studio" },
              { href: "/editor", label: "Visual Editor" },
            ].map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-bg-card text-text-main"
                      : "text-text-muted hover:bg-bg-card hover:text-text-main"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
