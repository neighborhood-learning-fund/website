import { supabaseAdmin } from "@/lib/supabase";

// Money the Scholarship Committee can still promise: paid gifts, minus running costs,
// minus what is already promised (approved or active awards, and what was paid on closed ones).
// Used by the Awards page and enforced again when awards are approved.
export async function fundsForAwards() {
  const db = supabaseAdmin();
  const [{ data: donations }, { data: expenses }, { data: awards }, { data: balances }] = await Promise.all([
    db.from("donations").select("amount_cents").eq("status", "paid"),
    db.from("expenses").select("amount_cents"),
    db.from("awards").select("id, status, amount_cents").in("status", ["approved", "active", "closed"]),
    db.from("award_balances").select("award_id, paid_cents"),
  ]);
  const paidOn = new Map((balances || []).map((b) => [b.award_id, Number(b.paid_cents)]));
  const contributions = (donations || []).reduce((s, d) => s + d.amount_cents, 0);
  const spent = (expenses || []).reduce((s, e) => s + e.amount_cents, 0);
  const committed = (awards || []).reduce((s, a) => s + (a.status === "closed" ? paidOn.get(a.id) ?? 0 : a.amount_cents), 0);
  return { contributions, spent, committed, available: contributions - spent - committed, paidOn };
}
