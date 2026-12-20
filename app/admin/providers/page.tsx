import Link from "next/link";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Providers", robots: { index: false, follow: false } };

export default async function Providers({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/providers");
  const flash = await readFlash(searchParams);
  const db = supabaseAdmin();
  const [{ data: apps }, { data: providers }] = await Promise.all([
    db.from("provider_interest").select("id, created_at, business_name, contact_name, email, boroughs, review_status").order("created_at", { ascending: false }).limit(500),
    db.from("providers").select("id, name, borough, neighborhood, approved, accepting_students, agreement_signed_on, portal_token_created_at, contact_email").order("name"),
  ]);
  const open = (apps || []).filter((a) => a.review_status === "new" || a.review_status === "in_review");
  const done = (apps || []).filter((a) => !(a.review_status === "new" || a.review_status === "in_review"));

  const AppTable = ({ rows }: { rows: typeof open }) => (
    <div className="table-wrap"><table className="data-table">
      <thead><tr><th>Received</th><th>Business</th><th>Contact</th><th>Boroughs</th><th>Status</th></tr></thead>
      <tbody>{rows.map((a) => (
        <tr key={a.id}>
          <td>{dateShort(a.created_at)}</td>
          <td><Link href={`/admin/providers/applications/${a.id}`}><strong>{a.business_name}</strong></Link></td>
          <td>{a.contact_name}<br /><span className="small">{a.email}</span></td>
          <td className="small">{a.boroughs?.join(", ") || "–"}</td>
          <td><Pill tone={toneFor(a.review_status)}>{label(a.review_status)}</Pill></td>
        </tr>
      ))}</tbody>
    </table></div>
  );

  return (
    <AdminShell staff={staff} active="/admin/providers" title="Tutoring providers" flash={flash}>
      <p className="lede" style={{ marginTop: 0 }}>Approve only after the provider agreement is signed in OpenSign. Approving lists them in the public directory and emails their private invoice portal link. <a href="/api/admin/export/provider-applications">Applications CSV</a> · <a href="/api/admin/export/providers">Providers CSV</a></p>
      <h2>Applications to review</h2>
      {open.length ? <AppTable rows={open} /> : <Empty>Nothing waiting.</Empty>}

      <h2>Approved providers</h2>
      {!providers?.length ? <Empty>None yet.</Empty> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Provider</th><th>Where</th><th>Directory</th><th>Agreement signed</th><th>Portal link</th></tr></thead>
          <tbody>{providers.map((p) => (
            <tr key={p.id}>
              <td><Link href={`/admin/providers/${p.id}`}><strong>{p.name}</strong></Link><br /><span className="small">{p.contact_email || "no contact email"}</span></td>
              <td className="small">{p.neighborhood ? `${p.neighborhood}, ` : ""}{p.borough}</td>
              <td>{p.approved ? <Pill tone="green">{p.accepting_students ? "Listed, taking students" : "Listed, full"}</Pill> : <Pill>Hidden</Pill>}</td>
              <td>{dateShort(p.agreement_signed_on)}</td>
              <td className="small">{p.portal_token_created_at ? `Issued ${dateShort(p.portal_token_created_at)}` : "Not issued"}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}

      {done.length > 0 && (<><h2>Past applications</h2><AppTable rows={done} /></>)}
    </AdminShell>
  );
}
