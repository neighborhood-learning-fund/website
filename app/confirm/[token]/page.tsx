import { confirmationForToken } from "@/lib/confirmations";
import { answerConfirmation } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Confirm tutoring sessions", robots: { index: false, follow: false } };

export default async function ConfirmSessions({ params }: { params: Promise<{ token: string }> }) {
  const token = (await params).token;
  const c = await confirmationForToken(token);
  if (!c) {
    return (
      <section className="section"><div className="wrap narrow">
        <h1 className="page-title">This link isn&apos;t valid</h1>
        <p className="lede">Reply to the email we sent you and we&apos;ll help.</p>
      </div></section>
    );
  }
  const total = c.sessions.reduce((s, x) => s + x.hours, 0);
  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="eyebrow">{c.month}</div>
        <h1 className="page-title">Did these sessions happen?</h1>
        <p className="lede">{c.provider} billed us for these tutoring sessions with {c.student}. We pay the provider only after you confirm.</p>
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Date</th><th>Hours</th><th>Format</th></tr></thead>
          <tbody>
            {c.sessions.map((s, i) => (
              <tr key={i}><td>{s.date}</td><td>{s.hours}</td><td>{s.format === "one_on_one" ? "One-on-one" : "Small group"}</td></tr>
            ))}
            <tr><td><strong>Total</strong></td><td><strong>{total}</strong></td><td></td></tr>
          </tbody>
        </table></div>

        {c.status === "confirmed" && <p className="success">Thank you. You confirmed these sessions.</p>}
        {c.status === "disputed" && <p className="notice">Thank you for telling us. We&apos;ll look into it and won&apos;t pay for these sessions until it&apos;s sorted out.</p>}
        {c.status === "pending" && c.invoiceStatus !== "submitted" && <p className="notice">This bill has already been handled. If something looks wrong, reply to our email.</p>}

        {c.status === "pending" && c.invoiceStatus === "submitted" && (
          <form action={answerConfirmation} className="card stack" style={{ marginTop: 24 }}>
            <input type="hidden" name="token" value={token} />
            <label className="mini-form" style={{ display: "grid" }}>
              Anything we should know? (optional)
              <textarea name="note" rows={3} placeholder="For example: the session on the 12th was canceled." />
            </label>
            <div className="btn-row" style={{ marginTop: 0 }}>
              <button name="answer" value="confirmed" className="btn">Yes, these sessions happened</button>
              <button name="answer" value="disputed" className="btn secondary">Something is wrong</button>
            </div>
            <p className="small muted" style={{ margin: 0 }}>Your answer doesn&apos;t affect your child&apos;s scholarship.</p>
          </form>
        )}
      </div>
    </section>
  );
}
