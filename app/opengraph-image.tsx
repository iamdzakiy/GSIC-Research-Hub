import { ImageResponse } from "next/og";

export const alt = "GSIC Hub, scholarships, competitions and research for ITB students";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0B1437", color: "#fff" }}>
        <div style={{ display: "flex", fontSize: 32, color: "#8EF0C4" }}>GSIC Research Hub, Institut Teknologi Bandung</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 88, lineHeight: 1.05 }}>
          <span>Find the opportunity</span>
          <span style={{ color: "#8EF0C4" }}>made for you.</span>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#CBD5E1" }}>Scholarships, competitions and student research</div>
      </div>
    ),
    size,
  );
}
