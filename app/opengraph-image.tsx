import { ImageResponse } from "next/og";

export const alt = "Neighborhood Learning Fund of New York: tutoring scholarships for New York students";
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
        <div style={{ display: "flex", flexDirection: "column", width: 640, justifyContent: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 3, color: "#0A6FBF", textTransform: "uppercase" }}>Neighborhood Learning Fund</div>
          <div style={{ fontSize: 68, fontWeight: 800, color: "#0B2545", lineHeight: 1.05, marginTop: 18 }}>Tutoring for every kid on the block.</div>
          <div style={{ fontSize: 30, color: "#4B5B70", marginTop: 24 }}>Give up to $1,700 and claim it back as a federal tax credit.</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, position: "absolute", right: 72, bottom: 72 }}>
          {BOOKS.map((b, i) => (
            <div key={i} style={{ width: 58, height: b.h, background: b.c, borderRadius: 10, display: "flex" }} />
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
