import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort, dateTime, dollars } from "@/lib/format";
import { newPortalLink, updateProvider } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Provider", robots: { index: false, follow: false } };

export default async function ProviderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const pid = Number((await params).id);
  const staff = await requireStaff(`/admin/providers/${pid}`);
  const flash = await readFlash(searchParams);
  const db = supabaseAdmin();
  const { data: p } = await db.from("providers").select("*").eq("id", pid).maybeSingle();
  if (!p) notFound();
  const [{ data: awards }, { data: invoices }] = await Promise.all([
    db.from("awards").select("id, student_first_name, amount_cents, status, school_year").eq("provider_id", pid).neq("status", "cancelled"),
    db.from("invoices").select("id, period_month, total_cents, status, submitted_at").eq("provider_id", pid).order("submitted_at", { ascending: false }),
  ]);

  return (
    <AdminShell staff={staff} active="/admin/providers" title={p.name} flash={flash}>
      <p style={{ marginTop: -8 }}><Link href="/admin/providers" className="small">All providers</Link>{p.application_id && <> · <Link href={`/admin/providers/applications/${p.application_id}`} className="small">Original application</Link></>} · <a href="/tutors" className="small">Public listing</a></p>
      <div className="grid-2">
        <form action={updateProvider} className="card stack">
          <input type="hidden" name="id" value={pid} />
          <h3 style={{ margin: 0 }}>Listing and contact</h3>
          <label className="check"><input type="checkbox" name="approved" defaultChecked={p.approved} /> Show in the public directory</label>
          <label className="check"><input type="checkbox" name="accepting_students" defaultChecked={p.accepting_students} /> Taking new students</label>
          <div className="mini-form">
            <label>Contact name<input name="contact_name" defaultValue={p.contact_name ?? ""} /></label>
            <label>Contact email (invoices and portal link)<input name="contact_email" type="email" defaultValue={p.contact_email ?? ""} /></label>
          </div>
          <label className="mini-form" style={{ display: "grid" }}>Payment setup note (never account numbers)<input name="payment_setup_note" defaultValue={p.payment_setup_note ?? ""} placeholder="e.g. ACH payee added in bank portal 3/2027; W-9 in Drive" /></label>
          <label className="mini-form" style={{ display: "grid" }}>Staff notes<textarea name="staff_notes" rows={2} defaultValue={p.staff_notes ?? ""} /></label>
          <div><button className="btn secondary small-btn">Save</button></div>
        </form>
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Invoice portal</h3>
          <p className="small" style={{ margin: 0 }}>{p.portal_token_created_at ? `Current link issued ${dateTime(p.portal_token_created_at)}.` : "No link issued yet."} Links are only ever shown in the email to the provider; the site stores a fingerprint, not the link.</p>
          <form action={newPortalLink}><input type="hidden" name="id" value={pid} /><button className="btn secondary small-btn">{p.portal_token_created_at ? "Replace link and email the new one" : "Create link and email it"}</button></form>
          <dl className="kv">
            <dt>Rates</dt><dd>${p.rate_one_on_one ?? "cap"}/hr one-on-one · ${p.rate_group ?? "cap"}/student-hr group</dd>
            <dt>Agreement signed</dt><dd>{dateShort(p.agreement_signed_on)}</dd>
            <dt>Listed</dt><dd>{p.neighborhood ? `${p.neighborhood}, ` : ""}{p.borough}</dd>
          </dl>
        </div>
      </div>

      <h2>Students assigned</h2>
      {!awards?.length ? <Empty>None yet.</Empty> : (
        <div className="table-wrap"><table className="data-table"><thead><tr><th>Award</th><th>Student</th><th>Year</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>{awards.map((a) => <tr key={a.id}><td>#{a.id}</td><td>{a.student_first_name}</td><td>{a.school_year}</td><td>{dollars(a.amount_cents)}</td><td><Pill tone={toneFor(a.status)}>{label(a.status)}</Pill></td></tr>)}</tbody>
        </table></div>
      )}
      <h2>Invoices</h2>
      {!invoices?.length ? <Empty>None yet.</Empty> : (
        <div className="table-wrap"><table className="data-table"><thead><tr><th>Invoice</th><th>Month</th><th>Total</th><th>Status</th><th>Submitted</th></tr></thead>
          <tbody>{invoices.map((i) => <tr key={i.id}><td><Link href={`/admin/invoices/${i.id}`}>#{i.id}</Link></td><td>{String(i.period_month).slice(0, 7)}</td><td>{dollars(i.total_cents)}</td><td><Pill tone={toneFor(i.status)}>{label(i.status)}</Pill></td><td>{dateShort(i.submitted_at)}</td></tr>)}</tbody>
        </table></div>
      )}
    </AdminShell>
  );
}
