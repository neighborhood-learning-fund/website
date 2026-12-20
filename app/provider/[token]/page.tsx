import { supabaseAdmin } from "@/lib/supabase";
import { nyToday, portalAwards, providerForToken } from "@/lib/providerPortal";
import { CAP_CENTS, rateFor } from "@/lib/rules/invoice";
import { dateShort, dollars } from "@/lib/format";
import { InvoiceForm } from "@/components/InvoiceForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Provider portal", robots: { index: false, follow: false } };

export default async function ProviderPortal({ params }: { params: Promise<{ token: string }> }) {
  const token = (await params).token;
  const p = await providerForToken(token);
  if (!p) {
    return (
      <section className="section"><div className="wrap narrow">
        <h1 className="page-title">This link doesn&apos;t work</h1>
        <p className="lede">Provider portal links are replaced if one is lost or shared. Email us and we&apos;ll send your current link.</p>
      </div></section>
    );
  }
  const awards = await portalAwards(p.id);
  const { data: invoices } = await supabaseAdmin().from("invoices").select("id, period_month, total_cents, status, submitted_at, rejection_reason, payment_reference").eq("provider_id", p.id).order("submitted_at", { ascending: false }).limit(50);
  const rates = {
    oneOnOneCents: p.rate_one_on_one != null ? Math.round(Number(p.rate_one_on_one) * 100) : null,
    groupCents: p.rate_group != null ? Math.round(Number(p.rate_group) * 100) : null,
  };
  const statusText: Record<string, string> = { submitted: "Under review", approved: "Approved, payment pending", paid: "Paid", rejected: "Needs changes", void: "Void" };

  return (
    <section className="section portal">
      <div className="wrap">
        <div className="eyebrow">Provider portal</div>
        <h1 className="page-title">{p.name}</h1>
        <p className="lede">Bill completed sessions for scholarship students once a month. We pay {dollars(rateFor("one_on_one", rates))}/hour one-on-one and {dollars(rateFor("small_group", rates))}/hour per student in small groups (caps: {dollars(CAP_CENTS.one_on_one)} and {dollars(CAP_CENTS.small_group)}), up to each student&apos;s remaining balance. Keep this link private.</p>

        <h2>Your scholarship students</h2>
        {!awards.length ? <p className="muted">No active scholarship students yet. Students appear here after their family signs the award letter.</p> : (
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Student</th><th>School year</th><th>Scholarship</th><th>Left to bill</th></tr></thead>
            <tbody>{awards.map((a) => <tr key={a.id}><td>{a.label}</td><td>{a.schoolYear}</td><td>{dollars(a.amountCents)}</td><td>{dollars(a.remainingCents)}</td></tr>)}</tbody>
          </table></div>
        )}

        {awards.length > 0 && (
          <>
            <h2>New invoice</h2>
            <InvoiceForm token={token} today={nyToday()} rates={rates} awards={awards.map((a) => ({ id: a.id, label: a.label, remainingCents: a.remainingCents }))} />
          </>
        )}

        <h2>Past invoices</h2>
        {!invoices?.length ? <p className="muted">None yet.</p> : (
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Invoice</th><th>Month</th><th>Total</th><th>Status</th><th>Submitted</th></tr></thead>
            <tbody>{invoices.map((i) => <tr key={i.id}><td>#{i.id}</td><td>{String(i.period_month).slice(0, 7)}</td><td>{dollars(i.total_cents)}</td><td>{statusText[i.status] ?? i.status}{i.status === "rejected" && i.rejection_reason ? `: ${i.rejection_reason}` : ""}{i.status === "paid" && i.payment_reference ? ` (ref ${i.payment_reference})` : ""}</td><td>{dateShort(i.submitted_at)}</td></tr>)}</tbody>
          </table></div>
        )}
      </div>
    </section>
  );
}
