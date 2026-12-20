import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort } from "@/lib/format";
import { updateFamilyInterest } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Families", robots: { index: false, follow: false } };

const STATUSES = ["new", "contacted", "applied", "archived"];

export default async function Families({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/families");
  const flash = await readFlash(searchParams);
  const status = STATUSES.includes(String(flash.params.status)) ? String(flash.params.status) : null;
  let q = supabaseAdmin().from("family_interest").select("*").order("created_at", { ascending: false }).limit(500);
  if (status) q = q.eq("status", status);
  const { data: rows } = await q;

  return (
    <AdminShell staff={staff} active="/admin/families" title="Family interest list" flash={flash}>
      <p className="lede" style={{ marginTop: 0 }}>Families who signed up before applications open. When applications open, everyone here gets the announcement. <a href="/api/admin/export/families">Download CSV</a></p>
      <div className="tabs">
        <a href="/admin/families" aria-current={!status ? "page" : undefined}>All</a>
        {STATUSES.map((s) => <a key={s} href={`/admin/families?status=${s}`} aria-current={status === s ? "page" : undefined}>{label(s)}</a>)}
      </div>
      {!rows?.length ? <Empty>No families yet.</Empty> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Received</th><th>Parent</th><th>Borough</th><th>Kids</th><th>Grades / school</th><th>Language</th><th>Status and notes</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{dateShort(r.created_at)}</td>
                  <td><strong>{r.parent_name}</strong><br /><a href={`mailto:${r.email}`} className="small">{r.email}</a>{r.phone && <><br /><span className="small">{r.phone}</span></>}</td>
                  <td>{r.county}</td>
                  <td>{r.children}</td>
                  <td className="small">{r.grades || "–"}<br />{r.school_type || ""}{r.services?.length ? <><br />{r.services.join(", ")}</> : null}{r.notes && <><br /><em>&ldquo;{r.notes}&rdquo;</em></>}</td>
                  <td>{r.language || "–"}</td>
                  <td>
                    <form action={updateFamilyInterest} className="mini-form">
                      <input type="hidden" name="id" value={r.id} />
                      <Pill tone={toneFor(r.status)}>{label(r.status)}</Pill>
                      <select name="status" defaultValue={r.status} aria-label="Status">{STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
                      <input name="notes" defaultValue={r.staff_notes || ""} placeholder="Notes" aria-label="Notes" />
                      <button className="btn secondary small-btn">Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
