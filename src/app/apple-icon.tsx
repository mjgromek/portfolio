import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Same mark as icon.svg: near-black tile, mono "mg", Iris dot. Full-bleed (iOS rounds the corners).
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0b",
          color: "#ededed",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          fontSize: 80,
          fontWeight: 600,
          letterSpacing: -3,
          fontFamily: "monospace",
        }}
      >
        mg
        <div style={{ position: "absolute", top: 34, right: 34, width: 22, height: 22, borderRadius: 11, background: "#8b8bff" }} />
      </div>
    ),
    size,
  );
}
