import type { IconKind } from "@/types/og";

export interface IconVectorDef {
  label: string;
  viewBox: string;
  paths: { d: string; fill?: boolean }[];
}

export const ICON_DEFS: Record<IconKind, IconVectorDef> = {
  sparkles: {
    label: "Sparkles",
    viewBox: "0 0 24 24",
    paths: [
      {
        d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
      },
      { d: "M20 3v4" },
      { d: "M22 5h-4" },
    ],
  },
  terminal: {
    label: "Terminal",
    viewBox: "0 0 24 24",
    paths: [{ d: "m4 17 6-6-6-6" }, { d: "M12 19h8" }],
  },
  code: {
    label: "Code",
    viewBox: "0 0 24 24",
    paths: [{ d: "m18 16 4-4-4-4" }, { d: "m6 8-4 4 4 4" }, { d: "m14.5 4-5 16" }],
  },
  rocket: {
    label: "Rocket",
    viewBox: "0 0 24 24",
    paths: [
      {
        d: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",
      },
      {
        d: "m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",
      },
      { d: "M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" },
      { d: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" },
    ],
  },
  cpu: {
    label: "CPU / AI",
    viewBox: "0 0 24 24",
    paths: [
      { d: "M12 20v2" },
      { d: "M12 2v2" },
      { d: "M17 20v2" },
      { d: "M17 2v2" },
      { d: "M2 12h2" },
      { d: "M2 17h2" },
      { d: "M2 7h2" },
      { d: "M20 12h2" },
      { d: "M20 17h2" },
      { d: "M20 7h2" },
      { d: "M7 20v2" },
      { d: "M7 2v2" },
      { d: "M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" },
      { d: "M9 9h6v6H9z" },
    ],
  },
  globe: {
    label: "Globe",
    viewBox: "0 0 24 24",
    paths: [
      { d: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z" },
      { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20z" },
      { d: "M2 12h20" },
    ],
  },
  zap: {
    label: "Zap",
    viewBox: "0 0 24 24",
    paths: [
      {
        d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
      },
    ],
  },
  shield: {
    label: "Shield",
    viewBox: "0 0 24 24",
    paths: [
      {
        d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      },
    ],
  },
  layers: {
    label: "Layers",
    viewBox: "0 0 24 24",
    paths: [
      {
        d: "m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z",
      },
      { d: "m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" },
      { d: "m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" },
    ],
  },
  "git-branch": {
    label: "Git Branch",
    viewBox: "0 0 24 24",
    paths: [
      { d: "M6 3v12" },
      { d: "M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" },
      { d: "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" },
      { d: "M18 9a9 9 0 0 1-9 9" },
    ],
  },
};

export const ICON_KEYS = Object.keys(ICON_DEFS) as IconKind[];
