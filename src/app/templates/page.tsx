"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { TemplateCard } from "@/components/template-card";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/lib/templates";
import type { TemplateCategory } from "@/types/og";
import { Search, Sparkles } from "lucide-react";

export default function TemplatesPage() {
  const [category, setCategory] = useState<TemplateCategory>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      const matchesCategory = category === "All" || t.category === category;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 pb-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                Template Gallery
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl">
                Professional OG Image Templates
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-text-muted sm:text-base">
                Pick any of our {TEMPLATES.length} distinct 1200×630 templates and open it straight
                into the Visual Editor. Every layer, font, gradient, and icon is editable.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-subtle)" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search templates..."
                  aria-label="Search templates"
                  className="w-full rounded-xl border border-border-main bg-bg-secondary py-2.5 pl-9 pr-4 text-sm text-text-main outline-none focus:border-[#D9551E] sm:w-64"
                />
              </div>
              <Link
                href="/create"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D9551E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B94414]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Generate with AI</span>
              </Link>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Template categories">
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#D9551E] text-white"
                      : "border border-border-main bg-bg-secondary text-text-muted hover:border-(--border-strong) hover:text-text-main"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-dashed border-(--border-strong) bg-bg-secondary p-12 text-center">
              <p className="text-base font-semibold text-text-main">
                No templates match &quot;{query}&quot;
              </p>
              <p className="mt-1 text-sm text-text-muted">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("All");
                  setQuery("");
                }}
                className="mt-4 rounded-lg bg-[#D9551E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B94414]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((tpl) => (
                <TemplateCard key={tpl.id} template={tpl} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
