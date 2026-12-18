import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";

import { CommandPalette } from "@/components/command-palette/command-palette";
import { CursorFollower } from "@/components/cursor/cursor-follower";
import { FirstLoadScript } from "@/components/preloader/first-load-script";
import { introHeadScript } from "@/components/preloader/intro";
import { TooltipProvider } from "@/components/ui/tooltip";
import { profile } from "@/content/profile";
import { SmoothScroll } from "@/lib/motion/lenis-provider";

import "./globals.css";

export const metadata: Metadata = {
  // TODO(michal): metadataBase once the domain is chosen (Day 3).
  title: { default: profile.name, template: `%s · ${profile.name}` },
  description: profile.positioning.text,
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-accent="iris" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        {/* First-visit intro decision, before <body> is parsed (owner: hero-motion; see preloader/intro.tsx). */}
        <FirstLoadScript html={introHeadScript} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>
          <TooltipProvider>
            {children}
            {/* One palette for every route (owner: contact). */}
            <CommandPalette />
          </TooltipProvider>
        </SmoothScroll>
        {/* Desktop fine-pointer only; renders nothing on touch or reduced motion (owner: cursor). */}
        <CursorFollower />
        {/* Vercel's /_vercel/* scripts exist only on Vercel; elsewhere they 404 and log console errors. */}
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
