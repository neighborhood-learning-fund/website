import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime, dollars } from "@/lib/format";
import { reviewInvoice } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice", robots: { index: false, follow: false } };

export default async function InvoiceDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const invId = Number((await params).id);
  const staff = await requireStaff(`/admin/invoices/${invId}`);
  const flash = await readFlash(searchParams);
  const db = supabaseAdmin();
  const { data: inv } = await db.from("invoices").select("*, providers(id, name, contact_email, payment_setup_note)").eq("id", invId).maybeSingle();
  if (!inv) notFound();
  const p = (Array.isArray(inv.providers) ? inv.providers[0] : inv.providers) as { id: number; name: string; contact_email: string | null; payment_setup_note: string | null };
  const { data: lines } = await db.from("invoice_lines").select("*, awards(student_first_name, application_id, amount_cents)").eq("invoice_id", invId).order("session_date");
  const awardIds = Array.from(new Set((lines || []).map((l) => l.award_id)));
  const { data: balances } = await db.from("award_balances").select("*").in("award_id", awardIds.length ? awardIds : [0]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <AdminShell staff={staff} active="/admin/invoices" title={`Invoice #${invId} · ${p.name}`} flash={flash}>
      <p style={{ marginTop: -8 }}><Pill tone={toneFor(inv.status)}>{label(inv.status)}</Pill> <span className="small muted">{String(inv.period_month).slice(0, 7)} · submitted {dateTime(inv.submitted_at)}</span> · <Link href={`/admin/providers/${p.id}`} className="small">Provider</Link> · <Link href="/admin/invoices" className="small">All invoices</Link></p>
      {inv.provider_note && <p className="callout"><strong>Provider&apos;s note</strong>{inv.provider_note}</p>}
      <div className="table-wrap"><table className="data-table">
        <thead><tr><th>Date</th><th>Student</th><th>Format</th><th>Hours</th><th>Rate</th><th>Amount</th><th>What was covered</th></tr></thead>
        <tbody>{(lines || []).map((l) => {
          const aw = Array.isArray(l.awards) ? l.awards[0] : l.awards;
          return (
            <tr key={l.id}>
              <td>{l.session_date}</td>
              <td><Link href={`/admin/applications/${aw?.application_id}`}>{aw?.student_first_name}</Link> <span className="small muted">award #{l.award_id}</span></td>
              <td>{l.format === "one_on_one" ? "One-on-one" : "Small group"}</td>
              <td>{Number(l.hours)}</td>
              <td>{dollars(l.rate_cents)}</td>
              <td>{dollars(l.amount_cents)}</td>
              <td className="small">{l.description || "–"}</td>
            </tr>
          );
        })}
          <tr><td colSpan={5}><strong>Total</strong></td><td><strong>{dollars(inv.total_cents)}</strong></td><td></td></tr>
        </tbody>
      </table></div>

      <h2>Scholarship balances after this invoice</h2>
      <div className="table-wrap"><table className="data-table">
        <thead><tr><th>Award</th><th>Award amount</th><th>Billed so far (incl. this)</th><th>Paid</th><th>Left</th></tr></thead>
        <tbody>{(balances || []).map((b) => <tr key={b.award_id}><td>#{b.award_id}</td><td>{dollars(b.amount_cents)}</td><td>{dollars(b.committed_cents)}</td><td>{dollars(b.paid_cents)}</td><td>{b.remaining_cents < 0 ? <Pill tone="red">{dollars(b.remaining_cents)}</Pill> : dollars(b.remaining_cents)}</td></tr>)}</tbody>
      </table></div>

      {inv.status === "submitted" && (
        <div className="grid-2" style={{ marginTop: 24 }}>
          <form action={reviewInvoice} className="card stack">
            <input type="hidden" name="id" value={invId} /><input type="hidden" name="decision" value="approve" />
            <strong>Approve for payment</strong>
            <label className="check small"><input type="checkbox" name="checked" /> I checked these sessions against the provider&apos;s attendance log (and, for a sample, with the family).</label>
            <div><button className="btn small-btn">Approve</button></div>
          </form>
          <form action={reviewInvoice} className="card stack">
            <input type="hidden" name="id" value={invId} />
            <strong>Send back</strong>
            <label className="mini-form" style={{ display: "grid" }}>Reason the provider will see<textarea name="reason" rows={2} /></label>
            <div className="btn-row" style={{ marginTop: 0 }}><button name="decision" value="reject" className="btn danger small-btn">Reject</button><button name="decision" value="void" className="btn secondary small-btn">Void (no email)</button></div>
          </form>
        </div>
      )}

      {inv.status === "approved" && (
        <form action={reviewInvoice} className="card stack" style={{ marginTop: 24 }}>
          <input type="hidden" name="id" value={invId} /><input type="hidden" name="decision" value="paid" />
          <strong>Record payment</strong>
          <p className="small" style={{ margin: 0 }}>Pay {dollars(inv.total_cents)} to {p.name} from the bank&apos;s website first. {p.payment_setup_note ? `Payment setup: ${p.payment_setup_note}.` : "No payment setup note on file for this provider yet."} Then record it here.</p>
          <div className="mini-form">
            <label>Paid on<input type="date" name="paid_on" defaultValue={today} required /></label>
            <label>Bank confirmation or check number<input name="reference" required /></label>
            {inv.total_cents > 500000 && <label>Second officer approving (over $5,000)<input name="second_officer" required /></label>}
          </div>
          <div><button className="btn small-btn">Record payment</button></div>
        </form>
      )}

      {inv.status === "paid" && <p className="success">Paid {dateTime(inv.paid_at)} · reference {inv.payment_reference} · recorded by {inv.paid_by}</p>}
      {inv.status === "rejected" && <p className="notice">Rejected by {inv.reviewed_by}: {inv.rejection_reason}</p>}
    </AdminShell>
  );
}
