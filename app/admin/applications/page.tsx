import Link from "next/link";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort } from "@/lib/format";
import { appRef } from "@/lib/notify";
import { familyApplicationsOpen } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata = { title: "Applications", robots: { index: false, follow: false } };

const STATUSES = ["submitted", "verification_requested", "documents_received", "eligible", "awarded", "waitlisted", "ineligible", "declined", "withdrawn"];

export default async function Applications({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/applications");
  const flash = await readFlash(searchParams);
  const status = STATUSES.includes(String(flash.params.status)) ? String(flash.params.status) : null;
  let q = supabaseAdmin().from("family_applications").select("id, created_at, parent_name, borough, students, status, household_size, income_band, verification_requested_at, documents_received_at").order("created_at", { ascending: true }).limit(1000);
  if (status) q = q.eq("status", status);
  const { data: rows } = await q;

  return (
    <AdminShell staff={staff} active="/admin/applications" title="Scholarship applications" flash={flash}>
      <p className="lede" style={{ marginTop: 0 }}>
        Each application moves: submitted → upload link sent → documents received → eligible → award proposed → committee approves → awarded.
        {!familyApplicationsOpen() && " Applications are closed on the website until FAMILY_APPLICATIONS_OPEN is turned on."} <a href="/api/admin/export/applications">Download CSV</a>
      </p>
      <div className="tabs">
        <a href="/admin/applications" aria-current={!status ? "page" : undefined}>All</a>
        {STATUSES.map((s) => <a key={s} href={`/admin/applications?status=${s}`} aria-current={status === s ? "page" : undefined}>{label(s)}</a>)}
      </div>
      {!rows?.length ? <Empty>No applications{status ? ` with status “${label(status)}”` : ""}.</Empty> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Ref</th><th>Received</th><th>Parent</th><th>Borough</th><th>Students</th><th>Self-reported income</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/admin/applications/${r.id}`}>{appRef(r.id)}</Link></td>
                  <td>{dateShort(r.created_at)}</td>
                  <td>{r.parent_name}</td>
                  <td>{r.borough}</td>
                  <td className="small">{(r.students as any[]).map((s) => `${s.first_name} (${s.grade}, ${s.school_type})`).join(", ")}</td>
                  <td className="small">{r.income_band} · {r.household_size} people</td>
                  <td><Pill tone={toneFor(r.status)}>{label(r.status)}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
