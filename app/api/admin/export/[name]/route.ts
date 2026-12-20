import { staffName } from "@/lib/admin";
import { audit } from "@/lib/audit";
import { csv } from "@/lib/format";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

// CSV downloads for staff. Income documents are never included.
const EXPORTS: Record<string, { table: string; select: string; order: string }> = {
  families: { table: "family_interest", select: "*", order: "created_at" },
  applications: { table: "family_applications", select: "id, created_at, status, parent_name, email, phone, address, borough, household_size, income_band, language, students, provider_choice_1, provider_choice_2, verified_income, verified_household_size, income_limit, prior_recipient, sibling_of_recipient, disqualified_person, lottery_number, school_year, decision_reason, reviewed_by, reviewed_at, staff_notes", order: "created_at" },
  "provider-applications": { table: "provider_interest", select: "*", order: "created_at" },
  providers: { table: "providers", select: "id, slug, name, borough, neighborhood, address, website, phone, contact_name, contact_email, subjects, grades, formats, languages, rate_one_on_one, rate_group, agreement_signed_on, approved, accepting_students, payment_setup_note, created_at", order: "name" },
  waitlist: { table: "waitlist", select: "email, created_at, unsubscribed_at, launch_notified_at", order: "created_at" },
  donors: { table: "donors", select: "id, sequence, donor_number, first_name, last_name, email, address, created_at", order: "id" },
  donations: { table: "donations", select: "id, donor_id, amount_cents, status, payment_method, tax_year, intends_credit, no_designation, created_at, paid_at, receipt_queued_at, stripe_payment_intent", order: "id" },
  awards: { table: "awards", select: "*", order: "id" },
  invoices: { table: "invoices", select: "*", order: "id" },
  "invoice-lines": { table: "invoice_lines", select: "*", order: "id" },
  expenses: { table: "expenses", select: "*", order: "spent_on" },
  acknowledgments: { table: "acknowledgments", select: "id, donor_id, tax_year, total_cents, donor_number, generated_by, generated_at", order: "id" },
  audit: { table: "audit_log", select: "*", order: "created_at" },
};

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const staff = await staffName();
  if (!staff) return Response.redirect(new URL("/admin/login", req.url), 303);
  const name = (await params).name;
  const spec = EXPORTS[name];
  if (!spec) return new Response("Unknown export", { status: 404 });
  const rows: Record<string, unknown>[] = [];
  const db = supabaseAdmin();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(spec.table).select(spec.select).order(spec.order).range(from, from + 999);
    if (error) return new Response(`Export failed: ${error.message}`, { status: 500 });
    rows.push(...((data || []) as unknown as Record<string, unknown>[]));
    if (!data || data.length < 1000) break;
  }
  await audit(staff, "exported_csv", spec.table, null, { rows: rows.length });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nlf-${name}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
