import { supabaseAdmin } from "./supabase";
import { hashToken } from "./security";
import { schoolYearRange } from "./rules/scholarship";
import type { AwardForInvoice } from "./rules/invoice";

export async function providerForToken(token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const { data } = await supabaseAdmin()
    .from("providers")
    .select("id, name, contact_name, contact_email, rate_one_on_one, rate_group, approved")
    .eq("portal_token_hash", hashToken(token))
    .maybeSingle();
  return data && data.approved ? data : null;
}

// Active scholarships assigned to this provider, with what's left on each.
export async function portalAwards(providerId: number): Promise<(AwardForInvoice & { schoolYear: string; amountCents: number })[]> {
  const db = supabaseAdmin();
  const { data: awards } = await db.from("awards").select("id, provider_id, status, student_first_name, grade, school_year, amount_cents, application_id").eq("provider_id", providerId).eq("status", "active").order("student_first_name");
  const ids = (awards || []).map((a) => a.id);
  const { data: bal } = await db.from("award_balances").select("award_id, remaining_cents").in("award_id", ids.length ? ids : [0]);
  const left = new Map((bal || []).map((b) => [b.award_id, b.remaining_cents as number]));
  return (awards || []).map((a) => {
    const range = schoolYearRange(a.school_year) ?? { start: "1900-01-01", end: "1900-01-01" };
    return {
      id: a.id, providerId: a.provider_id, status: a.status, remainingCents: left.get(a.id) ?? a.amount_cents,
      schoolYearStart: range.start, schoolYearEnd: range.end,
      // First name, grade and application number only: enough to tell students apart, no surnames.
      label: `${a.student_first_name} (grade ${a.grade}, #${a.application_id})`,
      schoolYear: a.school_year, amountCents: a.amount_cents,
    };
  });
}

export const nyToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
