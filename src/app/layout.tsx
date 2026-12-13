import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: {
    default: "OGCraft — Design. Generate. Share.",
    template: "%s | OGCraft",
  },
  description:
    "Create stunning 1200×630 Open Graph images for your portfolio, projects, and SaaS products. Generate with AI, customize visually, and download instantly.",
  keywords: [
    "Open Graph",
    "OG image generator",
    "social share preview",
    "developer tools",
    "visual editor",
    "AI design",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Space+Grotesk:wght@500;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg-primary text-text-main">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
