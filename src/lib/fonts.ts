import type { FontFamilyOption } from "@/types/og";

export const FONT_OPTIONS: {
  label: string;
  value: FontFamilyOption;
  cssFamily: string;
}[] = [
  {
    label: "Geist Sans",
    value: "Geist",
    cssFamily: "'Geist', 'Inter', system-ui, -apple-system, sans-serif",
  },
  {
    label: "Inter",
    value: "Inter",
    cssFamily: "'Inter', system-ui, -apple-system, sans-serif",
  },
  {
    label: "Geist Mono",
    value: "Geist Mono",
    cssFamily: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  {
    label: "Space Grotesk",
    value: "Space Grotesk",
    cssFamily: "'Space Grotesk', 'Inter', system-ui, sans-serif",
  },
  {
    label: "Plus Jakarta Sans",
    value: "Plus Jakarta Sans",
    cssFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  },
  {
    label: "Playfair Display",
    value: "Playfair Display",
    cssFamily: "'Playfair Display', Georgia, serif",
  },
];

export function getCssFontFamily(font: FontFamilyOption): string {
  return FONT_OPTIONS.find((f) => f.value === font)?.cssFamily ?? "system-ui, sans-serif";
}

export function getCanvasFontFamily(font: FontFamilyOption): string {
  return getCssFontFamily(font);
}
