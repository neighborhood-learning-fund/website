import { supabaseAdmin } from "@/lib/supabase";
import { nyToday, portalAwards, providerForToken } from "@/lib/providerPortal";
import { checkInvoice } from "@/lib/rules/invoice";
import { alertStaff, deliverSoon, queueEmail } from "@/lib/email/outbox";
import * as T from "@/lib/email/templates";
import { requestConfirmations } from "@/lib/confirmations";

export const runtime = "nodejs";

const fail = (errors: string[], status = 400) => Response.json({ errors }, { status });

// A provider submits a monthly invoice. Every check runs here on the server (the form's checks are only a convenience),
// then the database re-checks balances inside one transaction.
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const provider = await providerForToken((await params).token);
  if (!provider) return fail(["This portal link isn't valid anymore. Email us for a new one."], 404);
  const b = await req.json().catch(() => null);
  if (!b || !Array.isArray(b.lines)) return fail(["Invalid request."]);

  const awards = await portalAwards(provider.id);
  const ids = awards.map((a) => a.id);
  const { data: billedRows } = await supabaseAdmin()
    .from("invoice_lines")
    .select("award_id, session_date, invoices!inner(status)")
    .in("award_id", ids.length ? ids : [0])
    .in("invoices.status", ["submitted", "approved", "paid"]);

  const periodMonth = String(b.periodMonth || "");
  const result = checkInvoice({
    providerId: provider.id,
    periodMonth,
    today: nyToday(),
    lines: b.lines.slice(0, 201).map((l: any) => ({
      awardId: Number(l.awardId), sessionDate: String(l.sessionDate || ""), hours: Number(l.hours),
      format: String(l.format || ""), description: String(l.description || ""),
    })),
    awards,
    rates: {
      oneOnOneCents: provider.rate_one_on_one != null ? Math.round(Number(provider.rate_one_on_one) * 100) : null,
      groupCents: provider.rate_group != null ? Math.round(Number(provider.rate_group) * 100) : null,
    },
    alreadyBilled: (billedRows || []).map((r) => ({ awardId: r.award_id, sessionDate: r.session_date })),
  });
  if (!result.ok) return fail(result.errors);

  const { data: invoiceId, error } = await supabaseAdmin().rpc("create_invoice", {
    p_provider: provider.id,
    p_period: `${periodMonth}-01`,
    p_note: String(b.note || "").slice(0, 1000),
    p_lines: result.lines.map((l) => ({
      award_id: l.awardId, session_date: l.sessionDate, hours: l.hours, format: l.format,
      rate_cents: l.rateCents, amount_cents: l.amountCents, description: l.description,
    })),
  });
  if (error || !invoiceId) {
    console.error("create_invoice", error?.message);
    return fail([/balance|billed|active/.test(error?.message || "") ? "Something changed since you opened this page (a balance or session was already billed). Reload and try again." : "We couldn't save the invoice. Please try again or email us."], 409);
  }
  const month = new Date(`${periodMonth}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  if (provider.contact_email) {
    await queueEmail({ to: provider.contact_email, template: "invoice_received", email: T.invoiceReceived({ name: provider.contact_name || "", month, total: result.totalCents, id: Number(invoiceId) }), dedupeKey: `invoice:${invoiceId}:received`, related: { table: "invoices", id: Number(invoiceId) } });
  }
  await requestConfirmations(Number(invoiceId), provider.name, month);
  await alertStaff(`Invoice #${invoiceId} from ${provider.name}`, [["Month", month], ["Total", `$${(result.totalCents / 100).toFixed(2)}`], ["Sessions", String(result.lines.length)]], `/admin/invoices/${invoiceId}`, `alert:invoice:${invoiceId}`);
  deliverSoon();
  return Response.json({ ok: true, id: invoiceId, totalCents: result.totalCents });
}
