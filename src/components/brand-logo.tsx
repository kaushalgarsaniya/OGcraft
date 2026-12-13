import React from "react";

export function OGCraftWordmark({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 468 108"
      fill="none"
      role="img"
      aria-label="OGCraft"
      className={className}
    >
      {/* Viewfinder Crop Brackets */}
      <path
        d="M18 36V22C18 18.6863 20.6863 16 24 16H38"
        stroke="#D9551E"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M138 16H152C155.314 16 158 18.6863 158 22V36"
        stroke="#D9551E"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M18 72V86C18 89.3137 20.6863 92 24 92H38"
        stroke="#D9551E"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M138 92H152C155.314 92 158 89.3137 158 86V72"
        stroke="#D9551E"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Bold 'OG' inside Aperture */}
      <circle cx="57" cy="54" r="21" stroke="currentColor" strokeWidth="9.5" />
      <path
        d="M134 40C129 35 122 32.5 114 32.5C101 32.5 92 42 92 54C92 66 101 75.5 114 75.5C126 75.5 135 67.5 135 55.5H116"
        stroke="currentColor"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Terracotta Divider Slash */}
      <path
        d="M174 78L192 28"
        stroke="#D9551E"
        strokeWidth="7"
        strokeLinecap="round"
      />

      {/* Clean 'craft' Wordmark */}
      <path
        d="M248 49C244 43.5 237.5 40.5 230 40.5C217 40.5 208 49.5 208 62.5C208 75.5 217 84.5 230 84.5C237.5 84.5 244 81.5 248 76"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M266 42V84M266 56C266 46.5 273 41 285 41H289"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M345 62.5C345 74.5 336 84 324.5 84C313 84 304 74.5 304 62.5C304 50.5 313 41 324.5 41C336 41 345 50.5 345 62.5ZM345 41V84"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M391 25H381C373 25 368 30 368 39V84M358 45H387"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M416 27V72C416 79.5 421 84 429 84H436M404 45H435"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OGCraftApertureMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 176 108"
      fill="none"
      role="img"
      aria-label="OGCraft"
      className={className}
    >
      <path
        d="M18 36V22C18 18.6863 20.6863 16 24 16H38"
        stroke="#D9551E"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M138 16H152C155.314 16 158 18.6863 158 22V36"
        stroke="#D9551E"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M18 72V86C18 89.3137 20.6863 92 24 92H38"
        stroke="#D9551E"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M138 92H152C155.314 92 158 89.3137 158 86V72"
        stroke="#D9551E"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="57" cy="54" r="21" stroke="currentColor" strokeWidth="10" />
      <path
        d="M134 40C129 35 122 32.5 114 32.5C101 32.5 92 42 92 54C92 66 101 75.5 114 75.5C126 75.5 135 67.5 135 55.5H116"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
