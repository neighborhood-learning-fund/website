export function LogoMark({ size = 36 }: { size?: number }) {
  // A row of rooftops over an open book: neighbors, learning.
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1f4d3a" />
      <path d="M8 18 L13 13 L18 18 L22 14 L26 18 L29 15 L32 18" fill="none" stroke="#d9932b" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M9 22 C13 20.5, 17 20.5, 20 23 C23 20.5, 27 20.5, 31 22 L31 30 C27 28.5, 23 28.5, 20 31 C17 28.5, 13 28.5, 9 30 Z" fill="#faf7f0" />
      <path d="M20 23 L20 31" stroke="#1f4d3a" strokeWidth="1.4" />
    </svg>
  );
}
