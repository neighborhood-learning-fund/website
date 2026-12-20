// Book Skyline: six rainbow books standing like a New York skyline.
const BOOKS = [
  { x: 9.6, h: 22, c: "#FF5A5F" },
  { x: 17.2, h: 31, c: "#FF9F1C" },
  { x: 24.8, h: 18, c: "#FFC83D" },
  { x: 32.4, h: 38, c: "#2EC27E" },
  { x: 40.0, h: 26, c: "#38B6FF" },
  { x: 47.6, h: 32, c: "#9B5DE5" },
];

export function LogoMark({ size = 40, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect width="64" height="64" rx="15" fill="#0B2545" />
      {BOOKS.map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={50 - b.h} width="6.6" height={b.h} rx="1.2" fill={b.c} />
          <rect x={b.x} y={50 - b.h + 3.5} width="6.6" height="1.4" fill="#0B2545" opacity="0.35" />
        </g>
      ))}
      <rect x="7" y="50.5" width="50" height="3" rx="1.5" fill="#ffffff" />
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`wordmark${light ? " light" : ""}`}>
      <span className="wordmark-name">Neighborhood Learning Fund</span>
      <span className="wordmark-sub">New York City</span>
    </span>
  );
}
