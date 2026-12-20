import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, label, readFlash } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Audit log", robots: { index: false, follow: false } };

export default async function Audit({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/audit");
  const flash = await readFlash(searchParams);
  const { data: rows } = await supabaseAdmin().from("audit_log").select("*").order("created_at", { ascending: false }).limit(300);
  return (
    <AdminShell staff={staff} active="/admin/audit" title="Audit log" flash={flash}>
      <p className="lede" style={{ marginTop: 0 }}>Every staff action, newest first. Records are kept for seven years. <a href="/api/admin/export/audit">Download CSV</a></p>
      {!rows?.length ? <Empty>Nothing yet.</Empty> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>When</th><th>Who</th><th>What</th><th>Record</th><th>Details</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><td className="small">{dateTime(r.created_at)}</td><td>{r.actor}</td><td>{label(r.action)}</td><td className="small">{r.entity}{r.entity_id ? ` #${r.entity_id}` : ""}</td><td className="small muted">{r.details ? JSON.stringify(r.details) : ""}</td></tr>)}</tbody>
        </table></div>
      )}
    </AdminShell>
  );
}
