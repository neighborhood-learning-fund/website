"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { confirmationForToken } from "@/lib/confirmations";
import { alertStaff, deliverSoon } from "@/lib/email/outbox";
import { audit } from "@/lib/audit";

// A family answers: the sessions happened, or something is wrong.
export async function answerConfirmation(f: FormData) {
  const token = String(f.get("token") ?? "");
  const answer = String(f.get("answer") ?? "");
  const note = String(f.get("note") ?? "").trim().slice(0, 1000);
  const c = await confirmationForToken(token);
  if (!c) redirect(`/confirm/${encodeURIComponent(token)}`);
  if (c.status !== "pending" || c.invoiceStatus !== "submitted") redirect(`/confirm/${encodeURIComponent(token)}`);
  if (answer !== "confirmed" && answer !== "disputed") redirect(`/confirm/${encodeURIComponent(token)}`);

  await supabaseAdmin()
    .from("session_confirmations")
    .update({ status: answer, method: "family_link", family_note: note || null, responded_at: new Date().toISOString() })
    .eq("id", c.id)
    .eq("status", "pending");
  await audit("family", answer === "confirmed" ? "family_confirmed_sessions" : "family_disputed_sessions", "session_confirmations", c.id, { invoice_id: c.invoiceId });
  if (answer === "disputed") {
    await alertStaff(
      `Family reported a problem with invoice #${c.invoiceId}`,
      [["Provider", c.provider], ["Student", c.student], ["Month", c.month], ["Family's note", note || "(none)"]],
      `/admin/invoices/${c.invoiceId}`,
      `alert:dispute:${c.id}`,
    );
    deliverSoon();
  }
  redirect(`/confirm/${encodeURIComponent(token)}`);
}
