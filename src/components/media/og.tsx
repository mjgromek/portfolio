import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

/** Site tokens, mirrored from globals.css (ImageResponse can't read CSS variables). */
const t = {
  bg: "#0a0a0b",
  surface: "#111113",
  border: "rgba(255,255,255,0.14)",
  text: "#ededed",
  muted: "#a1a1aa",
  accent: "#8b8bff",
};

export const ogSize = { width: 1200, height: 630 } as const;

const fontDir = path.join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans");
const font = (file: string) => readFile(path.join(fontDir, file));

type OgInput = {
  /** Small mono-style label, top left. */
  eyebrow: string;
  title: string;
  /** One sentence taken from profile.ts. */
  body: string;
  /** Chips along the bottom (from profile.ts). */
  chips?: string[];
};

/** Shared OG layout. Text comes only from profile.ts; never put captures or student data here. */
export async function ogImage({ eyebrow, title, body, chips = [] }: OgInput) {
  const [medium, semibold] = await Promise.all([font("Geist-Medium.ttf"), font("Geist-SemiBold.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: t.bg,
          color: t.text,
          padding: 72,
          fontFamily: "Geist",
          borderTop: `6px solid ${t.accent}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 26, color: t.muted, fontWeight: 500, letterSpacing: 1 }}>{eyebrow}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: title.length <= 16 ? 96 : 60, fontWeight: 600, lineHeight: 1.05, letterSpacing: title.length <= 16 ? -3 : -2, maxWidth: 1000 }}>{title}</div>
          <div style={{ display: "flex", fontSize: title.length <= 16 ? 36 : 30, color: t.muted, fontWeight: 500, lineHeight: 1.3, maxWidth: 980, maxHeight: 120, overflow: "hidden" }}>{body}</div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {chips.map((c) => (
            <div
              key={c}
              style={{
                display: "flex",
                fontSize: 24,
                fontWeight: 500,
                color: t.text,
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 999,
                padding: "8px 20px",
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: medium, weight: 500, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
