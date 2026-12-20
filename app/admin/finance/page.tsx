import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, label, readFlash } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateShort, dollars } from "@/lib/format";
import { ninetyPercentShortfall } from "@/lib/rules/invoice";
import { addExpense } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Finance", robots: { index: false, follow: false } };

const CATEGORIES = ["filing", "fees", "software", "payment_processing", "insurance", "compensation", "other"];

export default async function Finance({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/finance");
  const flash = await readFlash(searchParams);
  const db = supabaseAdmin();
  const [{ data: years }, { data: expenses }] = await Promise.all([
    db.from("ninety_percent_by_year").select("*").order("year", { ascending: false }),
    db.from("expenses").select("*").order("spent_on", { ascending: false }).limit(300),
  ]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <AdminShell staff={staff} active="/admin/finance" title="Finance" flash={flash}>
      <h2 style={{ marginTop: 0 }}>The 90 percent test</h2>
      <p className="small muted">To stay a qualified scholarship granting organization, at least 90% of the fund&apos;s income each year must go to scholarships. This counts contributions as income; add any interest by hand when you prepare the return. Scholarships count when an invoice is recorded as paid.</p>
      {!years?.length ? <Empty>No money in or out yet.</Empty> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Year</th><th>Contributions</th><th>Scholarships paid</th><th>Share</th><th>Still needed to reach 90%</th><th>Expenses</th></tr></thead>
          <tbody>{years.map((y) => {
            const share = y.contributions_cents ? (100 * y.scholarships_cents) / y.contributions_cents : null;
            const short = ninetyPercentShortfall(y.contributions_cents, y.scholarships_cents);
            return <tr key={y.year}><td>{y.year}</td><td>{dollars(y.contributions_cents)}</td><td>{dollars(y.scholarships_cents)}</td><td>{share == null ? "–" : `${share.toFixed(1)}%`}</td><td>{short ? dollars(short) : "On track"}</td><td>{dollars(y.expenses_cents)}</td></tr>;
          })}</tbody>
        </table></div>
      )}

      <h2>Record an expense</h2>
      <form action={addExpense} className="card mini-form">
        <label>Date<input type="date" name="spent_on" defaultValue={today} required /></label>
        <label>Category<select name="category" defaultValue="filing">{CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select></label>
        <label>Paid to<input name="vendor" required placeholder="e.g. NY Department of State" /></label>
        <label>What for<input name="description" placeholder="e.g. Certificate of incorporation filing" /></label>
        <label>Amount ($)<input name="amount" inputMode="decimal" size={8} required /></label>
        <button className="btn small-btn">Add</button>
      </form>
      <p className="small muted">Keep the receipt in Drive (07 Finance and banking). Expenses can&apos;t be edited or deleted here, so the record stays complete; enter a correcting note if needed. <a href="/api/admin/export/expenses">Expenses CSV</a></p>

      {!!expenses?.length && (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Date</th><th>Category</th><th>Paid to</th><th>What for</th><th>Amount</th><th>Entered by</th></tr></thead>
          <tbody>{expenses.map((e) => <tr key={e.id}><td>{dateShort(e.spent_on + "T12:00:00Z")}</td><td>{label(e.category)}</td><td>{e.vendor}</td><td className="small">{e.description || "–"}</td><td>{dollars(e.amount_cents)}</td><td className="small">{e.created_by}</td></tr>)}</tbody>
        </table></div>
      )}
    </AdminShell>
  );
}
