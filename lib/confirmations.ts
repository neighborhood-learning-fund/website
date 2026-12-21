// Family confirmation of tutoring sessions before a provider invoice can be approved.
// Server only.

import { supabaseAdmin } from "./supabase";
import { hashToken, newToken } from "./security";
import { siteUrl } from "./config";
import { queueEmail } from "./email/outbox";
import * as T from "./email/templates";

export type SessionRow = { date: string; hours: number };

// Create one confirmation request per student on the invoice and email each family.
export async function requestConfirmations(invoiceId: number, providerName: string, month: string): Promise<number> {
  const db = supabaseAdmin();
  const { data: lines } = await db
    .from("invoice_lines")
    .select("award_id, session_date, hours, awards(student_first_name, application_id, family_applications(parent_name, email))")
    .eq("invoice_id", invoiceId)
    .order("session_date");
  const byAward = new Map<number, { student: string; parent: string; email: string; sessions: SessionRow[] }>();
  for (const l of lines || []) {
    const aw: any = Array.isArray(l.awards) ? l.awards[0] : l.awards;
    const fam: any = aw && (Array.isArray(aw.family_applications) ? aw.family_applications[0] : aw.family_applications);
    const cur = byAward.get(l.award_id) ?? { student: aw?.student_first_name || "your child", parent: fam?.parent_name || "", email: fam?.email || "", sessions: [] as SessionRow[] };
    cur.sessions.push({ date: l.session_date, hours: Number(l.hours) });
    byAward.set(l.award_id, cur);
  }
  let sent = 0;
  for (const [awardId, x] of byAward) {
    const { token, hash } = newToken();
    const { data: row, error } = await db
      .from("session_confirmations")
      .insert({ invoice_id: invoiceId, award_id: awardId, token_hash: hash })
      .select("id")
      .maybeSingle();
    if (error || !row) { console.error("session_confirmations insert", error?.message); continue; }
    if (!x.email) continue; // staff will see it as pending and can record a written confirmation
    await queueEmail({
      to: x.email,
      template: "session_confirm_request",
      email: T.sessionConfirmRequest({ name: x.parent, student: x.student, provider: providerName, month, sessions: x.sessions, link: `${siteUrl()}/confirm/${token}` }),
      dedupeKey: `confirm:${invoiceId}:${awardId}`,
      related: { table: "session_confirmations", id: row.id },
    });
    sent++;
  }
  return sent;
}

export async function confirmationForToken(token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const db = supabaseAdmin();
  const { data: c } = await db
    .from("session_confirmations")
    .select("id, invoice_id, award_id, status, responded_at, invoices(status, period_month, providers(name)), awards(student_first_name)")
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (!c) return null;
  const { data: lines } = await db.from("invoice_lines").select("session_date, hours, format").eq("invoice_id", c.invoice_id).eq("award_id", c.award_id).order("session_date");
  const inv: any = Array.isArray(c.invoices) ? c.invoices[0] : c.invoices;
  const prov: any = inv && (Array.isArray(inv.providers) ? inv.providers[0] : inv.providers);
  const aw: any = Array.isArray(c.awards) ? c.awards[0] : c.awards;
  return {
    id: c.id as number,
    invoiceId: c.invoice_id as number,
    status: c.status as "pending" | "confirmed" | "disputed",
    invoiceStatus: inv?.status as string,
    provider: (prov?.name as string) || "your tutoring provider",
    student: (aw?.student_first_name as string) || "your child",
    month: inv?.period_month ? new Date(`${String(inv.period_month).slice(0, 7)}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "",
    sessions: (lines || []).map((l) => ({ date: l.session_date as string, hours: Number(l.hours), format: l.format as string })),
  };
}

// True only when every student on the invoice has a confirmed row.
export async function invoiceFullyConfirmed(invoiceId: number): Promise<{ ok: boolean; pending: number; disputed: number }> {
  const db = supabaseAdmin();
  const { data: lines } = await db.from("invoice_lines").select("award_id").eq("invoice_id", invoiceId);
  const awards = new Set((lines || []).map((l) => l.award_id as number));
  const { data: rows } = await db.from("session_confirmations").select("award_id, status").eq("invoice_id", invoiceId);
  const status = new Map((rows || []).map((r) => [r.award_id as number, r.status as string]));
  let pending = 0, disputed = 0;
  for (const a of awards) {
    const s = status.get(a);
    if (s === "disputed") disputed++;
    else if (s !== "confirmed") pending++;
  }
  return { ok: awards.size > 0 && pending === 0 && disputed === 0, pending, disputed };
}
