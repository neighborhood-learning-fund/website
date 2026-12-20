import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort, dateTime, dollars } from "@/lib/format";
import { appRef } from "@/lib/notify";
import { AWARD_CAP_CENTS, defaultIncomeLimit, eligibilityProblems } from "@/lib/rules/scholarship";
import { proposeAward, requestVerification, saveVerification, setEligibility } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Application", robots: { index: false, follow: false } };

export default async function ApplicationDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const appId = Number((await params).id);
  const staff = await requireStaff(`/admin/applications/${appId}`);
  const flash = await readFlash(searchParams);
  const db = supabaseAdmin();
  const { data: a } = await db.from("family_applications").select("*").eq("id", appId).maybeSingle();
  if (!a) notFound();
  const [{ data: docs }, { data: awards }, { data: providers }, { data: log }] = await Promise.all([
    db.from("verification_documents").select("*").eq("application_id", appId).order("uploaded_at"),
    db.from("awards").select("*, providers(name)").eq("application_id", appId).order("student_index"),
    db.from("providers").select("id, name, borough, accepting_students").eq("approved", true).order("name"),
    db.from("audit_log").select("*").eq("entity", "family_applications").eq("entity_id", appId).order("created_at", { ascending: false }).limit(30),
  ]);
  const students = a.students as { first_name: string; grade: string; school: string; school_type: string; subjects: string[] }[];
  const provName = (pid: number | null) => providers?.find((p) => p.id === pid)?.name ?? (pid ? `#${pid}` : "–");
  const suggestedLimit = a.income_limit ?? defaultIncomeLimit(a.school_year, a.verified_household_size ?? a.household_size);
  const problems = eligibilityProblems({
    verifiedIncome: a.verified_income == null ? null : Number(a.verified_income),
    incomeLimit: a.income_limit == null ? null : Number(a.income_limit),
    householdSize: a.verified_household_size, disqualifiedPerson: a.disqualified_person, documentsReceived: (docs?.length ?? 0) > 0,
  });
  const linkLive = a.verification_expires_at && new Date(a.verification_expires_at) > new Date();
  const closed = ["withdrawn", "ineligible", "declined"].includes(a.status);

  return (
    <AdminShell staff={staff} active="/admin/applications" title={`${appRef(appId)} · ${a.parent_name}`} flash={flash}>
      <p style={{ marginTop: -8 }}><Pill tone={toneFor(a.status)}>{label(a.status)}</Pill> <span className="small muted">Received {dateTime(a.created_at)} · {a.school_year}</span> · <Link href="/admin/applications" className="small">All applications</Link></p>

      <div className="grid-2">
        <div className="card">
          <h3>Family</h3>
          <dl className="kv">
            <dt>Parent</dt><dd>{a.parent_name}</dd>
            <dt>Email</dt><dd><a href={`mailto:${a.email}`}>{a.email}</a></dd>
            <dt>Phone</dt><dd>{a.phone || "–"}</dd>
            <dt>Address</dt><dd>{a.address}</dd>
            <dt>Borough</dt><dd>{a.borough}</dd>
            <dt>Household</dt><dd>{a.household_size} people · {a.income_band} (self-reported)</dd>
            <dt>Language</dt><dd>{a.language || "–"}</dd>
            <dt>Provider picks</dt><dd>1. {provName(a.provider_choice_1)} · 2. {provName(a.provider_choice_2)}</dd>
            {a.notes && <><dt>Their note</dt><dd>{a.notes}</dd></>}
          </dl>
        </div>
        <div className="card">
          <h3>1. Income documents</h3>
          {docs?.length ? (
            <ul className="file-list">{docs.map((d) => <li key={d.id}><a href={`/admin/doc/${d.id}`} target="_blank" rel="noreferrer">{d.original_name}</a><span className="small muted">{Math.round(d.size_bytes / 1024)} KB · {dateShort(d.uploaded_at)}</span></li>)}</ul>
          ) : <p className="muted">None uploaded yet.</p>}
          <p className="small muted">
            {a.verification_requested_at ? `Upload link sent ${dateTime(a.verification_requested_at)}; ${linkLive ? `works until ${dateShort(a.verification_expires_at)}` : "expired"}.` : "No upload link sent yet."}
            {" "}Opening a file is logged. Files open for 60 seconds.
          </p>
          {!closed && (
            <form action={requestVerification}>
              <input type="hidden" name="id" value={appId} />
              <button className="btn secondary small-btn">{a.verification_requested_at ? "Send a new upload link" : "Email the family an upload link"}</button>
            </form>
          )}
        </div>
      </div>

      <h2>Students</h2>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>#</th><th>Name</th><th>Grade</th><th>School</th><th>Subjects</th><th>Award</th></tr></thead>
          <tbody>
            {students.map((s, i) => {
              const aw = awards?.find((x) => x.student_index === i && x.status !== "cancelled");
              return (
                <tr key={i}>
                  <td>{i + 1}</td><td><strong>{s.first_name}</strong></td><td>{s.grade}</td><td>{s.school}<br /><span className="small muted">{s.school_type}</span></td>
                  <td className="small">{s.subjects?.join(", ") || "–"}</td>
                  <td>
                    {aw ? (
                      <><Pill tone={toneFor(aw.status)}>{label(aw.status)}</Pill> {dollars(aw.amount_cents)} · {(Array.isArray(aw.providers) ? aw.providers[0] : aw.providers)?.name ?? "no provider"}</>
                    ) : ["eligible", "waitlisted", "awarded"].includes(a.status) ? (
                      <form action={proposeAward} className="mini-form">
                        <input type="hidden" name="id" value={appId} /><input type="hidden" name="student_index" value={i} />
                        <label>Provider
                          <select name="provider_id" defaultValue={a.provider_choice_1 ?? ""}>
                            <option value="">Choose later</option>
                            {providers?.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.borough}){p.accepting_students ? "" : " – not taking students"}</option>)}
                          </select>
                        </label>
                        <label>Amount<input name="amount" defaultValue={AWARD_CAP_CENTS / 100} inputMode="decimal" size={7} /></label>
                        <button className="btn small-btn">Propose award</button>
                      </form>
                    ) : <span className="small muted">After eligibility</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>2. Verify</h2>
      <form action={saveVerification} className="card stack">
        <input type="hidden" name="id" value={appId} />
        <div className="mini-form">
          <label>Verified household income ($/yr)<input name="verified_income" defaultValue={a.verified_income ?? ""} inputMode="decimal" /></label>
          <label>Verified household size<input name="verified_household_size" defaultValue={a.verified_household_size ?? ""} inputMode="numeric" size={4} /></label>
          <label>Income limit for that size ($)<input name="income_limit" defaultValue={suggestedLimit ?? ""} inputMode="decimal" /></label>
        </div>
        <div className="mini-form">
          <label className="check"><input type="checkbox" name="prior_recipient" defaultChecked={a.prior_recipient} /> Had a scholarship last year</label>
          <label className="check"><input type="checkbox" name="sibling_of_recipient" defaultChecked={a.sibling_of_recipient} /> Sibling of a current recipient</label>
          <label className="check"><input type="checkbox" name="disqualified_person" defaultChecked={a.disqualified_person} /> Related to a board member, officer or major donor</label>
        </div>
        <label className="mini-form" style={{ display: "grid" }}>Staff notes (not shown to the family)<textarea name="staff_notes" rows={2} defaultValue={a.staff_notes ?? ""} /></label>
        <div><button className="btn secondary small-btn">Save verification</button> {a.reviewed_by && <span className="small muted">Last saved by {a.reviewed_by}, {dateTime(a.reviewed_at)}</span>}</div>
        <p className="small muted" style={{ margin: 0 }}>Limit is 300% of area median gross income for the household size. Use the figure the board adopted for {a.school_year}.</p>
      </form>

      <h2>3. Decide</h2>
      <div className="grid-2">
        <form action={setEligibility} className="card stack">
          <input type="hidden" name="id" value={appId} /><input type="hidden" name="decision" value="eligible" />
          <strong>Mark eligible</strong>
          {problems.length > 0 ? <ul className="warn-list">{problems.map((p) => <li key={p}>{p}</li>)}</ul> : <p className="small" style={{ margin: 0 }}>All checks pass.</p>}
          <label className="check small"><input type="checkbox" name="documents_offline" /> Documents were checked in person or by mail (none uploaded)</label>
          <div><button className="btn small-btn" disabled={closed || a.status === "awarded"}>Mark eligible</button></div>
        </form>
        <form action={setEligibility} className="card stack">
          <input type="hidden" name="id" value={appId} />
          <strong>Not eligible, declined or withdrawn</strong>
          <label className="mini-form" style={{ display: "grid" }}>Reason the family will see<textarea name="reason" rows={2} defaultValue={a.decision_reason ?? ""} placeholder="For example: household income is above the limit for a household of 4." /></label>
          <label className="check small"><input type="checkbox" name="notify" defaultChecked /> Email the family (includes how to ask for reconsideration within 30 days)</label>
          <div className="btn-row" style={{ marginTop: 0 }}>
            <button name="decision" value="ineligible" className="btn danger small-btn">Not eligible</button>
            <button name="decision" value="declined" className="btn secondary small-btn">Decline</button>
            <button name="decision" value="withdrawn" className="btn secondary small-btn">Family withdrew</button>
            {closed && <button name="decision" value="reopen" className="btn secondary small-btn">Reopen</button>}
          </div>
        </form>
      </div>

      <h2>History</h2>
      {!log?.length ? <Empty>No staff actions yet.</Empty> : (
        <div className="table-wrap"><table className="data-table"><tbody>
          {log.map((l) => <tr key={l.id}><td className="small">{dateTime(l.created_at)}</td><td>{l.actor}</td><td>{label(l.action)}</td><td className="small muted">{l.details ? JSON.stringify(l.details) : ""}</td></tr>)}
        </tbody></table></div>
      )}
    </AdminShell>
  );
}
