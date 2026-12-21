import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort, dollars } from "@/lib/format";
import { donationGate, MIN_SCHOOLS } from "@/lib/gate";
import { DONOR_NUMBER_FORMAT_READY } from "@/lib/donorNumber";
import { generateAcknowledgments, queueLaunchAnnouncement, requeueReceipt } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Donors", robots: { index: false, follow: false } };

export default async function Donors({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/donors");
  const flash = await readFlash(searchParams);
  const db = supabaseAdmin();
  const [{ data: gifts }, { data: waitlist }, { count: waitTotal }, { count: unsubscribed }, { data: acks }] = await Promise.all([
    db.from("donations").select("id, amount_cents, status, tax_year, paid_at, created_at, intends_credit, payment_method, receipt_queued_at, donors(first_name, last_name, email, donor_number)").order("created_at", { ascending: false }).limit(300),
    db.from("waitlist").select("email, created_at, unsubscribed_at, launch_notified_at").order("created_at", { ascending: false }).limit(200),
    db.from("waitlist").select("*", { count: "exact", head: true }).is("unsubscribed_at", null),
    db.from("waitlist").select("*", { count: "exact", head: true }).not("unsubscribed_at", "is", null),
    db.from("acknowledgments").select("tax_year, total_cents"),
  ]);
  const gate = await donationGate();
  const open = gate.accepting;
  const thisYear = new Date().getFullYear();
  const ackYear = new Date().getMonth() === 0 ? thisYear - 1 : thisYear;
  const ackSummary = new Map<number, { n: number; cents: number }>();
  for (const a of acks || []) { const e = ackSummary.get(a.tax_year) ?? { n: 0, cents: 0 }; e.n++; e.cents += a.total_cents; ackSummary.set(a.tax_year, e); }

  return (
    <AdminShell staff={staff} active="/admin/donors" title="Donors" flash={flash}>
      <p className="lede" style={{ marginTop: 0 }}>Each paid gift gets an automatic receipt. Year-end acknowledgments with donor numbers go out by January 31. <a href="/api/admin/export/donors">Donors CSV</a> · <a href="/api/admin/export/donations">Gifts CSV</a> · <a href="/api/admin/export/waitlist">Waitlist CSV</a></p>

      <h2>Gifts</h2>
      {!gifts?.length ? <Empty>No gifts yet. Donations open once New York lists the fund and DONATIONS_OPEN is on.</Empty> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Date</th><th>Donor</th><th>Donor number</th><th>Amount</th><th>Tax year</th><th>Status</th><th>Receipt</th></tr></thead>
          <tbody>{gifts.map((g) => {
            const d = (Array.isArray(g.donors) ? g.donors[0] : g.donors) as any;
            return (
              <tr key={g.id}>
                <td>{dateShort(g.paid_at || g.created_at)}</td>
                <td>{d?.first_name} {d?.last_name}<br /><span className="small">{d?.email}</span></td>
                <td className="small">{d?.donor_number || <span className="muted">pending format</span>}</td>
                <td>{dollars(g.amount_cents)}<br /><span className="small muted">{g.payment_method === "us_bank_account" ? "bank" : g.payment_method}</span></td>
                <td>{g.tax_year}{g.intends_credit ? "" : <><br /><span className="small muted">not for credit</span></>}</td>
                <td><Pill tone={toneFor(g.status)}>{label(g.status)}</Pill></td>
                <td>{g.receipt_queued_at ? <span className="small">Queued {dateShort(g.receipt_queued_at)}</span> : g.status === "paid" ? <form action={requeueReceipt}><input type="hidden" name="id" value={g.id} /><button className="btn secondary small-btn">Queue receipt</button></form> : "–"}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
      )}

      <h2>Year-end acknowledgments</h2>
      <div className="card stack">
        {!DONOR_NUMBER_FORMAT_READY && <p className="notice" style={{ margin: 0 }}>Donor numbers aren&apos;t set up yet. The IRS gives the required format in the SGO portal after registration; implement it in lib/donorNumber.ts. Acknowledgments won&apos;t queue for donors without a number.</p>}
        <form action={generateAcknowledgments} className="mini-form">
          <label>Tax year<input name="tax_year" defaultValue={ackYear} inputMode="numeric" size={6} /></label>
          <button className="btn small-btn">Queue acknowledgments</button>
          <span className="small muted">One email per donor per year, listing every qualifying gift. Running it again only adds donors who weren&apos;t sent yet.</span>
        </form>
        {ackSummary.size > 0 && <p className="small" style={{ margin: 0 }}>{Array.from(ackSummary).map(([y, s]) => `${y}: ${s.n} sent, ${dollars(s.cents)}`).join(" · ")}</p>}
      </div>

      <h2>Waitlist ({waitTotal ?? 0} subscribed, {unsubscribed ?? 0} unsubscribed)</h2>
      <div className="card stack">
        <p className="small" style={{ margin: 0 }}>When donations open, send the one launch email everyone on the list asked for. {open ? "Donations are open." : !gate.switchOn ? "Locked until donations are open (New York listing, CHAR410 filed, DONATIONS_OPEN on)." : `Locked until enough families are confirmed: ${gate.students} of ${gate.minStudents} eligible students, ${gate.schools} of ${MIN_SCHOOLS}+ schools.`}</p>
        <form action={queueLaunchAnnouncement} className="mini-form">
          <label>Type EMAIL THE WAITLIST to confirm<input name="confirm" autoComplete="off" disabled={!open} /></label>
          <button className="btn small-btn" disabled={!open}>Queue launch email</button>
        </form>
      </div>
      {!waitlist?.length ? <Empty>No one on the waitlist yet.</Empty> : (
        <div className="table-wrap" style={{ marginTop: 16 }}><table className="data-table">
          <thead><tr><th>Email</th><th>Joined</th><th>Status</th></tr></thead>
          <tbody>{waitlist.map((w) => <tr key={w.email}><td>{w.email}</td><td>{dateShort(w.created_at)}</td><td>{w.unsubscribed_at ? <Pill>Unsubscribed</Pill> : w.launch_notified_at ? <Pill tone="green">Launch email queued</Pill> : <Pill tone="blue">Waiting</Pill>}</td></tr>)}</tbody>
        </table></div>
      )}
    </AdminShell>
  );
}
