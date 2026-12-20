import Link from "next/link";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort, dollars } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoices", robots: { index: false, follow: false } };

const STATUSES = ["submitted", "approved", "paid", "rejected", "void"];

export default async function Invoices({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/invoices");
  const flash = await readFlash(searchParams);
  const status = STATUSES.includes(String(flash.params.status)) ? String(flash.params.status) : "submitted";
  const { data: rows } = await supabaseAdmin().from("invoices").select("*, providers(name)").eq("status", status).order("submitted_at").limit(500);
  const total = (rows || []).reduce((s, r) => s + r.total_cents, 0);

  return (
    <AdminShell staff={staff} active="/admin/invoices" title="Provider invoices" flash={flash}>
      <p className="lede" style={{ marginTop: 0 }}>Providers bill completed sessions through their portal. Review → approve → an officer pays in the bank&apos;s website → record the payment here. This site never moves money. <a href="/api/admin/export/invoices">Invoices CSV</a> · <a href="/api/admin/export/invoice-lines">Sessions CSV</a></p>
      <div className="tabs">{STATUSES.map((s) => <a key={s} href={`/admin/invoices?status=${s}`} aria-current={status === s ? "page" : undefined}>{s === "approved" ? "Approved (to pay)" : label(s)}</a>)}</div>
      {!rows?.length ? <Empty>No {label(status).toLowerCase()} invoices.</Empty> : (
        <>
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Invoice</th><th>Provider</th><th>Month</th><th>Total</th><th>Submitted</th><th>Status</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/admin/invoices/${r.id}`}>#{r.id}</Link></td>
                <td>{(Array.isArray(r.providers) ? r.providers[0] : r.providers)?.name}</td>
                <td>{String(r.period_month).slice(0, 7)}</td>
                <td>{dollars(r.total_cents)}</td>
                <td>{dateShort(r.submitted_at)}</td>
                <td><Pill tone={toneFor(r.status)}>{label(r.status)}</Pill></td>
              </tr>
            ))}</tbody>
          </table></div>
          <p className="small muted">Total shown: {dollars(total)}</p>
        </>
      )}
    </AdminShell>
  );
}
