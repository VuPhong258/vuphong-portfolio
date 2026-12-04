import { ImageResponse } from "next/og";

export const alt = "Tran Nguyen Vu Phong — Software Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background:
            "radial-gradient(circle at 80% 25%, rgba(138,99,248,0.55), transparent 55%), radial-gradient(circle at 95% 90%, rgba(90,140,255,0.4), transparent 50%), #030305",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4, color: "#8A63F8", fontWeight: 600 }}>
          HELLO, I&apos;M TRAN NGUYEN VU PHONG
        </div>
        <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1.05, marginTop: 24 }}>
          Software Developer
        </div>
        <div
          style={{
            fontSize: 38,
            marginTop: 28,
            backgroundImage: "linear-gradient(90deg, #9C7AFA, #5A8CFF)",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          React · Next.js · TypeScript · Node.js
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 56, fontSize: 26, color: "#d5d5d5" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#00FF88" }} />
          Open to full-time roles · Ho Chi Minh City
        </div>
      </div>
    ),
    size
  );
}
