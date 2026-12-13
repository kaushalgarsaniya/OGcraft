"use client";

import React, { useEffect, useState } from "react";
import type { AIDesignStyle, AIGenerateResponse, OGDocument } from "@/types/og";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, Sparkles, Upload, X } from "lucide-react";

const STYLE_OPTIONS: AIDesignStyle[] = [
  "Modern",
  "Futuristic",
  "Developer-focused",
  "Minimal",
  "Gradient",
  "Abstract",
  "3D",
  "Corporate",
  "Editorial",
];

const PALETTE_PRESETS = [
  "Deep navy, electric purple & cyan",
  "Obsidian black, emerald green & slate",
  "Midnight indigo, amber gold & white",
  "Clean light paper, slate & violet",
  "Carbon charcoal, sky blue & coral",
];

interface AIPanelProps {
  compact?: boolean;
  onGenerated: (doc: OGDocument, meta?: { summary?: string; warning?: string }) => void;
}

export function AIPanel({ compact = false, onGenerated }: AIPanelProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [brandName, setBrandName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<AIDesignStyle>("Futuristic");
  const [palette, setPalette] = useState(PALETTE_PRESETS[0]);
  const [logoDataUrl, setLogoDataUrl] = useState<string | undefined>(undefined);
  const [logoName, setLogoName] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<{
    configured: boolean;
    reasoningModel: string;
    imageModel: string | null;
  } | null>(null);

  useEffect(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then((data) => setStatusInfo(data))
      .catch(() => {});
  }, []);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError("Logo image must be under 1.5 MB.");
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(file.type)) {
      setError("Please upload a PNG, JPEG, WEBP, or SVG logo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoDataUrl(reader.result);
        setLogoName(file.name);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim() && !prompt.trim()) {
      setError("Enter a project title or a design prompt to generate an OG image.");
      return;
    }

    setLoading(true);
    setError(null);
    setWarning(null);
    setSummary(null);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          brandName,
          prompt,
          style,
          palette,
          logoDataUrl,
        }),
      });

      const data = (await res.json()) as AIGenerateResponse;
      if (!res.ok || !data.success || !data.document) {
        setError(data.error || "AI generation could not be completed.");
        return;
      }

      setSummary(data.conceptSummary || "Generated an editable OG design.");
      if (data.warning) {
        setWarning(data.warning);
      }
      onGenerated(data.document, {
        summary: data.conceptSummary,
        warning: data.warning,
      });
    } catch {
      setError("Network error while reaching AI generation endpoint. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-3" : "space-y-4"}>
      {statusInfo && !statusInfo.configured && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold text-amber-950 dark:text-amber-300">Gemini API Key Not Configured</p>
              <p className="mt-1 leading-relaxed text-text-muted">
                Set <code className="font-semibold text-amber-800 dark:text-amber-300">GEMINI_API_KEY</code> in{" "}
                <code>.env.local</code> on the server to enable AI generation. You can still use
                all 12+ templates and the Visual Editor freely.
              </p>
            </div>
          </div>
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-text-muted">
          Project / Website Title *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. NexusAI Workflow Studio"
          maxLength={140}
          className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-sm text-text-main outline-none focus:border-[#D9551E]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-text-muted">
          Description
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Orchestrate multi-agent developer workflows with deterministic evals."
          maxLength={350}
          className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-sm text-text-main outline-none focus:border-[#D9551E]"
        />
      </div>

      <div className={compact ? "space-y-3" : "grid grid-cols-1 gap-4 sm:grid-cols-2"}>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-muted">
            Website or Brand Name
          </label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g. nexusai.dev"
            className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 font-mono text-sm text-text-main outline-none focus:border-[#D9551E]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-text-muted">
            Design Style
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value as AIDesignStyle)}
            className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-sm text-text-main outline-none focus:border-[#D9551E]"
          >
            {STYLE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-text-muted">
          Preferred Color Palette
        </label>
        <input
          type="text"
          value={palette}
          onChange={(e) => setPalette(e.target.value)}
          placeholder="e.g. Dark navy, electric purple & cyan"
          className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-sm text-text-main outline-none focus:border-[#D9551E]"
        />
        {!compact && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {PALETTE_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPalette(p)}
                className="rounded-md border border-border-main bg-bg-card px-2 py-0.5 text-[11px] text-text-muted hover:border-[#D9551E] hover:text-text-main"
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-text-muted">
          Design Instructions / Prompt
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Create a premium futuristic OG image with subtle technology graphics and crisp typography..."
          maxLength={1000}
          className="w-full rounded-lg border border-border-main bg-bg-primary px-3 py-2 text-sm text-text-main outline-none focus:border-[#D9551E]"
        />
      </div>

      {/* Optional Logo Upload */}
      <div>
        <label className="mb-1 block text-xs font-medium text-text-muted">
          Optional Logo
        </label>
        {logoDataUrl ? (
          <div className="flex items-center justify-between rounded-lg border border-border-main bg-bg-primary px-3 py-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoDataUrl}
                alt="Uploaded logo"
                className="h-7 w-7 rounded object-contain"
              />
              <span className="truncate text-xs text-text-main">{logoName}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLogoDataUrl(undefined);
                setLogoName("");
              }}
              className="text-text-muted hover:text-red-400"
              aria-label="Remove logo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-(--border-strong) bg-bg-primary px-3 py-2.5 text-xs text-text-muted transition-colors hover:border-[#D9551E] hover:text-text-main">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload PNG, JPEG, WEBP, or SVG (max 1.5MB)</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </label>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-900 dark:text-red-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <div className="flex-1">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="mt-2 inline-flex items-center gap-1 font-semibold text-red-700 underline dark:text-red-300"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry Generation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {warning && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="leading-relaxed">{warning}</p>
          </div>
        </div>
      )}

      {summary && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-900 dark:text-emerald-200">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <p className="leading-relaxed">{summary}</p>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D9551E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B94414] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generating Design...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>{summary ? "Regenerate Variation" : "Generate OG Design"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
