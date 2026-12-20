// Decorative hero scene: a rainbow skyline of books under a sun, with a few windows lit.
const BOOKS = [
  { x: 20, w: 34, h: 120, c: "#FF5A5F" },
  { x: 58, w: 40, h: 176, c: "#FF9F1C" },
  { x: 102, w: 30, h: 96, c: "#FFC83D" },
  { x: 136, w: 46, h: 232, c: "#2EC27E" },
  { x: 186, w: 36, h: 150, c: "#38B6FF" },
  { x: 226, w: 44, h: 200, c: "#9B5DE5" },
  { x: 274, w: 32, h: 128, c: "#FF5A5F" },
  { x: 310, w: 40, h: 168, c: "#FFC83D" },
  { x: 354, w: 34, h: 110, c: "#2EC27E" },
  { x: 392, w: 44, h: 188, c: "#38B6FF" },
];

export function HeroArt() {
  return (
    <svg viewBox="0 0 456 360" className="hero-art" aria-hidden="true">
      <circle cx="350" cy="92" r="54" fill="#FFC83D" />
      <circle cx="350" cy="92" r="72" fill="#FFC83D" opacity="0.18" />
      <g fill="#ffffff">
        <ellipse cx="96" cy="70" rx="44" ry="16" />
        <ellipse cx="124" cy="58" rx="30" ry="18" />
        <ellipse cx="240" cy="40" rx="30" ry="11" />
      </g>
      {BOOKS.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={318 - b.h} width={b.w} height={b.h} rx="5" fill={b.c} />
          <rect x={b.x} y={318 - b.h + 14} width={b.w} height="6" fill="#0B2545" opacity="0.18" />
          <rect x={b.x} y={300} width={b.w} height="6" fill="#0B2545" opacity="0.18" />
          {i % 3 === 1 && <rect x={b.x + b.w / 2 - 6} y={318 - b.h + 40} width="12" height="14" rx="2" fill="#FFF6C9" />}
        </g>
      ))}
      <rect x="8" y="318" width="440" height="10" rx="5" fill="#0B2545" />
    </svg>
  );
}
