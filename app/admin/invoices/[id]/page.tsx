import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime, dollars } from "@/lib/format";
import { recordSessionConfirmation, reviewInvoice } from "../../actions";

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
  const { data: confs } = await db.from("session_confirmations").select("award_id, status, method, family_note, staff_note, recorded_by, responded_at").eq("invoice_id", invId);
  const confBy = new Map((confs || []).map((c) => [c.award_id as number, c]));
  const students = new Map<number, { name: string; app: number }>();
  for (const l of lines || []) {
    const aw = Array.isArray(l.awards) ? l.awards[0] : l.awards;
    students.set(l.award_id, { name: aw?.student_first_name || `award #${l.award_id}`, app: aw?.application_id });
  }
  const allConfirmed = students.size > 0 && [...students.keys()].every((a) => confBy.get(a)?.status === "confirmed");
  const { count: priorPaid } = await db.from("invoices").select("id", { count: "exact", head: true }).eq("provider_id", p.id).eq("status", "paid");
  const needsSecond = inv.total_cents > 200000 || !priorPaid;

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

      <h2>Family confirmations</h2>
      <p className="small muted" style={{ marginTop: -8 }}>Each family gets an email asking whether the sessions happened. The invoice can be approved only when every family has confirmed.</p>
      <div className="table-wrap"><table className="data-table">
        <thead><tr><th>Student</th><th>Status</th><th>How</th><th>Note</th>{inv.status === "submitted" && <th>Record a written answer</th>}</tr></thead>
        <tbody>{[...students.entries()].map(([awardId, s]) => {
          const c = confBy.get(awardId);
          const st = c?.status || "pending";
          return (
            <tr key={awardId}>
              <td><Link href={`/admin/applications/${s.app}`}>{s.name}</Link> <span className="small muted">award #{awardId}</span></td>
              <td><Pill tone={st === "confirmed" ? "green" : st === "disputed" ? "red" : "yellow"}>{label(st)}</Pill></td>
              <td className="small">{c?.method === "family_link" ? `Family, ${dateTime(c.responded_at)}` : c?.method === "staff_recorded" ? `${c.recorded_by}, ${dateTime(c.responded_at)}` : "–"}</td>
              <td className="small">{c?.family_note || c?.staff_note || "–"}</td>
              {inv.status === "submitted" && (
                <td>
                  <form action={recordSessionConfirmation} className="mini-form">
                    <input type="hidden" name="id" value={invId} /><input type="hidden" name="award_id" value={awardId} />
                    <input name="staff_note" placeholder="Where is the written answer?" />
                    <button name="decision" value="confirmed" className="btn secondary small-btn">Confirmed</button>
                    <button name="decision" value="disputed" className="btn secondary small-btn">Problem</button>
                  </form>
                </td>
              )}
            </tr>
          );
        })}</tbody>
      </table></div>

      {inv.status === "submitted" && (
        <div className="grid-2" style={{ marginTop: 24 }}>
          <form action={reviewInvoice} className="card stack">
            <input type="hidden" name="id" value={invId} /><input type="hidden" name="decision" value="approve" />
            <strong>Approve for payment</strong>
            <label className="check small"><input type="checkbox" name="checked" /> I checked these sessions against the provider&apos;s attendance log.</label>
            {!allConfirmed && <p className="small" style={{ margin: 0 }}>Waiting on family confirmations above.</p>}
            <div><button className="btn small-btn" disabled={!allConfirmed}>Approve</button></div>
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
            {needsSecond && <label>Second officer approving ({inv.total_cents > 200000 ? "over $2,000" : "first payment to this provider"})<input name="second_officer" required /></label>}
          </div>
          <div><button className="btn small-btn">Record payment</button></div>
        </form>
      )}

      {inv.status === "paid" && <p className="success">Paid {dateTime(inv.paid_at)} · reference {inv.payment_reference} · recorded by {inv.paid_by}</p>}
      {inv.status === "rejected" && <p className="notice">Rejected by {inv.reviewed_by}: {inv.rejection_reason}</p>}
    </AdminShell>
  );
}
