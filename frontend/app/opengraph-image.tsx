import { ImageResponse } from "next/og";

export const alt = "HATroom: HAT and USAT preparation with past papers and mock tests";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a HATroom link is shared on WhatsApp, Facebook or X. */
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
          background: "linear-gradient(135deg, #0b1a3a 0%, #1e5fd6 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800, color: "#fcd34d" }}>HATroom</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>
          HAT &amp; USAT preparation
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 36, color: "#dbeafe" }}>
          Past papers, full mock tests and worked solutions. Free.
        </div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 30, color: "#fcd34d" }}>hatrooom.com</div>
      </div>
    ),
    size,
  );
}
