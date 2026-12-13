import type { OGDocument, OGMetadataInput } from "@/types/og";

const DOC_KEY = "ogcraft_active_document_v1";
const META_KEY = "ogcraft_metadata_draft_v1";

export function saveActiveDocument(doc: OGDocument): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DOC_KEY, JSON.stringify(doc));
  } catch {
    // Ignore storage quota exceeded errors gracefully
  }
}

export function loadActiveDocument(): OGDocument | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DOC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OGDocument;
    if (parsed && parsed.width === 1200 && parsed.height === 630 && Array.isArray(parsed.layers)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveMetadataDraft(meta: OGMetadataInput): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

export function loadMetadataDraft(): OGMetadataInput | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OGMetadataInput;
  } catch {
    return null;
  }
}
