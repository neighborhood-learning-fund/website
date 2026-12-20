import Link from "next/link";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort, dollars } from "@/lib/format";
import { appRef } from "@/lib/notify";
import { AWARD_CAP_CENTS, fundingCutline, programWarnings, rankCandidates, tierOf } from "@/lib/rules/scholarship";
import { approveAwards, awardLetter, notifyDecisions, waitlistRemaining } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Awards", robots: { index: false, follow: false } };

export default async function Awards({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/awards");
  const flash = await readFlash(searchParams);
  const db = supabaseAdmin();
  const [{ data: apps }, { data: awards }, { data: donations }, { data: expenses }, { data: balances }] = await Promise.all([
    db.from("family_applications").select("id, parent_name, students, status, verified_income, income_limit, prior_recipient, sibling_of_recipient, lottery_number, decision_notified_at").in("status", ["eligible", "waitlisted", "awarded"]),
    db.from("awards").select("*, providers(name)").neq("status", "cancelled").order("id"),
    db.from("donations").select("amount_cents").eq("status", "paid"),
    db.from("expenses").select("amount_cents"),
    db.from("award_balances").select("award_id, paid_cents"),
  ]);
  const paidOn = new Map((balances || []).map((b) => [b.award_id, b.paid_cents as number]));
  const contributions = (donations || []).reduce((s, d) => s + d.amount_cents, 0);
  const spent = (expenses || []).reduce((s, e) => s + e.amount_cents, 0);
  const committed = (awards || []).reduce((s, a) => s + (a.status === "approved" || a.status === "active" ? a.amount_cents : a.status === "closed" ? paidOn.get(a.id) ?? 0 : 0), 0);
  const available = contributions - spent - committed;

  const awardFor = (appId: number, idx: number) => awards?.find((a) => a.application_id === appId && a.student_index === idx);
  const candidates = (apps || []).flatMap((a) =>
    (a.students as any[]).map((s, i) => ({
      applicationId: a.id, studentIndex: i, name: s.first_name, school: s.school, schoolType: s.school_type,
      priorRecipient: a.prior_recipient, siblingOfRecipient: a.sibling_of_recipient,
      verifiedIncome: Number(a.verified_income ?? 0), incomeLimit: Number(a.income_limit ?? 1), lotteryNumber: a.lottery_number,
      award: awardFor(a.id, i),
    }))
  ).filter((c) => !c.award || c.award.status === "proposed");
  const ranked = rankCandidates(candidates);
  const cut = fundingCutline(ranked, (c) => c.award?.amount_cents ?? AWARD_CAP_CENTS, Math.max(0, available));
  const approvedList = (awards || []).filter((a) => ["approved", "active", "closed"].includes(a.status));
  const warnings = programWarnings(approvedList);
  const toNotify = (apps || []).filter((a) => ["awarded", "waitlisted"].includes(a.status) && !a.decision_notified_at).length;
  const tierName = ["", "Last year's recipient", "Sibling of recipient", "Everyone else"];

  return (
    <AdminShell staff={staff} active="/admin/awards" title="Awards" flash={flash}>
      <div className="kpis">
        <div className="kpi"><strong>{dollars(contributions)}</strong><span>Contributions received</span></div>
        <div className="kpi"><strong>{dollars(committed)}</strong><span>Committed to approved awards</span></div>
        <div className="kpi"><strong>{dollars(spent)}</strong><span>Expenses</span></div>
        <div className={`kpi ${available > 0 ? "attention" : ""}`}><strong>{dollars(available)}</strong><span>Available for new awards</span></div>
      </div>

      <h2>Priority list for the Scholarship Committee</h2>
      <p className="small muted">Order: last year&apos;s recipients, then siblings of recipients, then everyone else. Within each group: public and charter school students first, then lowest income relative to the limit, then the random draw fixed when the family applied. The red line is where the money available runs out.</p>
      {!ranked.length ? <Empty>No eligible students waiting. Mark applications eligible on the <Link href="/admin/applications">Applications</Link> page.</Empty> : (
        <form action={approveAwards}>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Rank</th><th></th><th>Student</th><th>Group</th><th>School</th><th>Income / limit</th><th>Proposed award</th></tr></thead>
              <tbody>
                {ranked.map((c, i) => (
                  <tr key={`${c.applicationId}-${c.studentIndex}`} className={i === cut.funded && i > 0 ? "cutline" : undefined}>
                    <td>{i + 1}</td>
                    <td>{c.award ? <input type="checkbox" name="award_id" value={c.award.id} defaultChecked={i < cut.funded} aria-label={`Approve ${c.name}`} /> : null}</td>
                    <td><Link href={`/admin/applications/${c.applicationId}`}>{c.name}</Link> <span className="small muted">{appRef(c.applicationId)}</span></td>
                    <td className="small">{tierName[tierOf(c)]}</td>
                    <td className="small">{c.school}<br /><span className="muted">{c.schoolType}</span></td>
                    <td className="small">{Math.round((100 * c.verifiedIncome) / c.incomeLimit)}%</td>
                    <td>{c.award ? <>{dollars(c.award.amount_cents)} · {(Array.isArray(c.award.providers) ? c.award.providers[0] : c.award.providers)?.name ?? <em>no provider yet</em>}</> : <span className="small muted">Propose on the application page</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card mini-form" style={{ marginTop: 16 }}>
            <label style={{ flex: 1 }}>Scholarship Committee approval (meeting date or minutes reference)<input name="committee_reference" placeholder="e.g. Committee meeting 2027-05-12, minutes item 3" required /></label>
            <button className="btn small-btn">Approve ticked awards</button>
          </div>
        </form>
      )}

      <h2>Approved awards</h2>
      {warnings.length > 0 && <ul className="warn-list">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
      {!approvedList.length ? <Empty>None yet.</Empty> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Award</th><th>Student</th><th>Provider</th><th>Amount</th><th>Status</th><th>Award letter (OpenSign)</th></tr></thead>
            <tbody>
              {approvedList.map((a) => (
                <tr key={a.id}>
                  <td>#{a.id}<br /><span className="small muted">{a.school_year}</span></td>
                  <td><Link href={`/admin/applications/${a.application_id}`}>{a.student_first_name}</Link><br /><span className="small muted">{a.school}</span></td>
                  <td>{(Array.isArray(a.providers) ? a.providers[0] : a.providers)?.name ?? "–"}</td>
                  <td>{dollars(a.amount_cents)}{paidOn.get(a.id) ? <><br /><span className="small muted">{dollars(paidOn.get(a.id)!)} paid</span></> : null}</td>
                  <td><Pill tone={toneFor(a.status)}>{label(a.status)}</Pill><br /><span className="small muted">{a.approved_by}</span></td>
                  <td>
                    <form action={awardLetter} className="mini-form">
                      <input type="hidden" name="id" value={a.id} />
                      {a.status === "approved" && !a.letter_sent_at && <button name="step" value="sent" className="btn secondary small-btn">Mark letter sent</button>}
                      {a.status === "approved" && a.letter_sent_at && <><span className="small">Sent {dateShort(a.letter_sent_at)}</span><button name="step" value="signed" className="btn small-btn">Signed → activate</button></>}
                      {a.status === "active" && <><span className="small">Signed {dateShort(a.letter_signed_at)}</span><button name="step" value="close" className="btn secondary small-btn">Close</button></>}
                      {a.status === "approved" && <button name="step" value="cancel" className="link-btn small">Cancel</button>}
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="small muted">Send each family&apos;s award letter from the OpenSign &ldquo;Award Letter&rdquo; template, then mark it sent here. When the family signs, mark it signed: that activates the award so the provider can bill against it.</p>

      <h2>Tell families</h2>
      <div className="card mini-form">
        <form action={notifyDecisions}><button className="btn small-btn" disabled={!toNotify}>Queue decision emails ({toNotify})</button></form>
        <form action={waitlistRemaining}><button className="btn secondary small-btn">Move eligible families without an award to the waitlist</button></form>
        <span className="small muted">Award emails list each child&apos;s amount and provider. Waitlist emails explain their place is kept. Each family gets each email once.</span>
      </div>
    </AdminShell>
  );
}
