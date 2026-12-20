export const dynamic = "force-dynamic";
export const metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default async function Unsubscribe({ searchParams }: { searchParams: Promise<{ e?: string; t?: string; done?: string }> }) {
  const { e, t, done } = await searchParams;
  return (
    <section className="section">
      <div className="wrap narrow">
        <h1 className="page-title">Unsubscribe</h1>
        {done === "1" ? <p className="success">Done. You won&apos;t get any more emails from our donor list.</p>
          : done === "0" ? <p className="notice">That link didn&apos;t work. Reply to any of our emails and we&apos;ll take you off the list by hand.</p>
          : e && t ? (
            <form method="post" action="/api/unsubscribe" className="form" style={{ maxWidth: 440 }}>
              <input type="hidden" name="e" value={e} /><input type="hidden" name="t" value={t} />
              <p className="lede" style={{ margin: 0 }}>Stop emails to <strong>{e}</strong>?</p>
              <button className="btn">Unsubscribe</button>
            </form>
          ) : <p className="lede">Use the link at the bottom of one of our emails.</p>}
      </div>
    </section>
  );
}
