import React, { Suspense } from "react";
import type { Metadata } from "next";
import { VisualEditor } from "@/components/editor/visual-editor";

export const metadata: Metadata = {
  title: "Visual Editor",
  description:
    "Customize Open Graph images with layers, typography, gradients, uploads, and instant 1200×630 PNG/JPEG export.",
};

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#0B1020] text-sm text-slate-400">
          Loading OGCraft Visual Editor...
        </div>
      }
    >
      <VisualEditor />
    </Suspense>
  );
}
