import { supabaseAdmin } from "./supabase";
import { alertStaff, deliverSoon, queueEmail, unsubscribeUrl } from "./email/outbox";
import * as T from "./email/templates";
import { org } from "./config";
import { dateShort } from "./format";

// What happens after each public form is saved. Never throws: the family's
// submission is already saved, so a notification problem must not show them an error.

export const appRef = (id: number) => `NLF-A${String(id).padStart(4, "0")}`;

async function safely(label: string, fn: () => Promise<unknown>) {
  try { await fn(); } catch (e) { console.error(`notify ${label}`, e); }
  deliverSoon();
}

export const onFamilyInterest = (id: number, x: { name: string; email: string; borough: string; children: number }) =>
  safely("family_interest", async () => {
    await queueEmail({ to: x.email, template: "family_interest_confirm", email: T.familyInterestConfirm({ name: x.name }), dedupeKey: `family-interest-confirm:${id}`, related: { table: "family_interest", id } });
    await alertStaff("New family interest form", [["Borough", x.borough], ["Children", String(x.children)]], "/admin/families", `alert:family-interest:${id}`);
  });

export const onFamilyApplication = (id: number, x: { name: string; email: string; borough: string; students: string[] }) =>
  safely("family_application", async () => {
    await queueEmail({ to: x.email, template: "family_application_confirm", email: T.familyApplicationConfirm({ name: x.name, students: x.students, reference: appRef(id) }), dedupeKey: `family-application-confirm:${id}`, related: { table: "family_applications", id } });
    await alertStaff(`New scholarship application ${appRef(id)}`, [["Borough", x.borough], ["Students", String(x.students.length)]], `/admin/applications/${id}`, `alert:family-application:${id}`);
  });

export const onProviderApplication = (id: number, x: { name: string; email: string; business: string; boroughs: string[] }) =>
  safely("provider_application", async () => {
    await queueEmail({ to: x.email, template: "provider_application_confirm", email: T.providerApplicationConfirm({ name: x.name, business: x.business }), dedupeKey: `provider-application-confirm:${id}`, related: { table: "provider_interest", id } });
    await alertStaff("New tutoring provider application", [["Business", x.business], ["Boroughs", x.boroughs.join(", ")]], `/admin/providers/applications/${id}`, `alert:provider-application:${id}`);
  });

export const onWaitlist = (email: string) =>
  safely("waitlist", async () => {
    await queueEmail({ to: email, template: "waitlist_confirm", email: T.waitlistConfirm({ unsubscribe: unsubscribeUrl(email) }), dedupeKey: `waitlist-confirm:${email.toLowerCase()}` });
  });

// Gift receipt. Called from the Stripe webhook once a gift is paid. Safe to call more than once.
export async function queueReceipt(donationId: number) {
  try {
    const db = supabaseAdmin();
    const { data: d } = await db
      .from("donations")
      .select("id, amount_cents, paid_at, tax_year, intends_credit, status, donors(first_name, last_name, email, donor_number)")
      .eq("id", donationId)
      .maybeSingle();
    if (!d || d.status !== "paid") return;
    const donor = (Array.isArray(d.donors) ? d.donors[0] : d.donors) as { first_name: string; last_name: string; email: string; donor_number: string | null } | null;
    if (!donor) return;
    const outId = await queueEmail({
      to: donor.email,
      template: "donation_receipt",
      email: T.donationReceipt({
        name: donor.first_name, amountCents: d.amount_cents, date: dateShort(d.paid_at), taxYear: d.tax_year,
        intendsCredit: d.intends_credit, ein: org.ein, donorNumber: donor.donor_number,
      }),
      dedupeKey: `receipt:${d.id}`,
      related: { table: "donations", id: d.id },
    });
    if (outId) await db.from("donations").update({ receipt_queued_at: new Date().toISOString() }).eq("id", d.id);
    await alertStaff("New gift received", [["Amount", `$${(d.amount_cents / 100).toFixed(2)}`], ["Tax year", String(d.tax_year)]], "/admin/donors", `alert:donation:${d.id}`);
  } catch (e) {
    console.error("queueReceipt", donationId, e);
  }
  deliverSoon();
}
