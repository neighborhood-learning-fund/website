import { ImageResponse } from "next/og";
import { org } from "@/lib/config";

export const alt = `${org.name}: ${org.headlineLead} ${org.headlineHighlight}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BOOKS = [
  { h: 220, c: "#FF5A5F" }, { h: 320, c: "#FF9F1C" }, { h: 180, c: "#FFC83D" },
  { h: 400, c: "#2EC27E" }, { h: 260, c: "#38B6FF" }, { h: 340, c: "#9B5DE5" },
];

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#E7F6FF", padding: 72, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 700, justifyContent: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 3, color: "#0A6FBF", textTransform: "uppercase" }}>Neighborhood Learning Fund</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 52, fontWeight: 800, color: "#0B2545", lineHeight: 1.08, marginTop: 18 }}>
            <span>{org.headlineLead}</span>
            <div style={{ display: "flex", alignSelf: "flex-start", background: "#FFC83D", padding: "2px 12px", marginLeft: -12, marginTop: 8, borderRadius: 8 }}>{org.headlineHighlight}</div>
          </div>
          <div style={{ fontSize: 28, color: "#4B5B70", marginTop: 26 }}>{org.pitch}</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, position: "absolute", right: 64, bottom: 64 }}>
          {BOOKS.map((b, i) => (
            <div key={i} style={{ width: 42, height: b.h * 0.9, background: b.c, borderRadius: 8, display: "flex" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
          {["#FF5A5F", "#FF9F1C", "#FFC83D", "#2EC27E", "#38B6FF", "#9B5DE5"].map((c) => (
            <div key={c} style={{ flex: 1, background: c, display: "flex" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
