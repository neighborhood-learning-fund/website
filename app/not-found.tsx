import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap narrow center">
        <div className="eyebrow">Page not found</div>
        <h1>This page wandered off the block.</h1>
        <p className="lede">The link may be old, or the page may have moved.</p>
        <div className="btn-row" style={{ justifyContent: "center" }}>
          <Link href="/" className="btn">Go home</Link>
          <Link href="/families" className="btn secondary">For families</Link>
        </div>
      </div>
    </section>
  );
}
