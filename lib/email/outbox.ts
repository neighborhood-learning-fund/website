import { after } from "next/server";
import { supabaseAdmin } from "../supabase";
import { org, siteUrl } from "../config";
import { sign, verifySignature } from "../security";
import type { Email } from "./templates";

// Every email goes through the outbox table first. That gives:
//  - a record of everything sent (or that would have been sent),
//  - no duplicates (dedupe_key is unique),
//  - retries when the email service is down,
//  - a hard off switch: nothing leaves until RESEND_API_KEY is set AND EMAIL_SENDING_ENABLED=true.

export function sendingStatus(): { enabled: boolean; reason: string } {
  if (!process.env.RESEND_API_KEY) return { enabled: false, reason: "RESEND_API_KEY is not set in Vercel." };
  if (process.env.EMAIL_SENDING_ENABLED !== "true") return { enabled: false, reason: "EMAIL_SENDING_ENABLED is not \"true\" in Vercel." };
  return { enabled: true, reason: "Sending is on." };
}

export const fromAddress = () => process.env.EMAIL_FROM || `${org.name} <${org.email}>`;
export const replyTo = () => process.env.EMAIL_REPLY_TO || org.email;
// Staff alerts go to the organization inbox, never a personal address.
export const staffInbox = () => process.env.STAFF_ALERT_EMAIL || "neighborhoodlearningfund@gmail.com";

export type QueueOptions = {
  to: string;
  template: string;
  email: Email;
  dedupeKey?: string;
  related?: { table: string; id: number };
};

// Returns the outbox id, or null if this exact email was already queued.
export async function queueEmail(o: QueueOptions): Promise<number | null> {
  const to = o.to.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
    console.error("queueEmail: bad address", o.template);
    return null;
  }
  const db = supabaseAdmin();
  const row = {
    to_email: to,
    template: o.template,
    subject: o.email.subject,
    html: o.email.html,
    text_body: o.email.text,
    dedupe_key: o.dedupeKey ?? null,
    related_table: o.related?.table ?? null,
    related_id: o.related?.id ?? null,
  };
  const { data, error } = o.dedupeKey
    ? await db.from("email_outbox").upsert(row, { onConflict: "dedupe_key", ignoreDuplicates: true }).select("id")
    : await db.from("email_outbox").insert(row).select("id");
  if (error) {
    console.error("queueEmail failed", o.template, error.message);
    return null;
  }
  return data?.[0]?.id ?? null;
}

export async function alertStaff(title: string, lines: [string, string][], path: string, dedupeKey?: string) {
  const { staffAlert } = await import("./templates");
  return queueEmail({
    to: staffInbox(),
    template: "staff_alert",
    email: staffAlert({ title, lines, link: `${siteUrl()}${path}` }),
    dedupeKey,
  });
}

// After the response is sent, try to deliver whatever is queued. Best effort:
// anything left over is picked up by the daily cron or the "Send queued" button.
export function deliverSoon() {
  try {
    after(async () => {
      try { await sendQueued(10); } catch (e) { console.error("deliverSoon", e); }
    });
  } catch {
    /* called outside a request; the cron will pick it up */
  }
}

type OutboxRow = { id: number; to_email: string; subject: string; html: string; text_body: string; template: string; attempts: number };

export async function sendQueued(limit = 25): Promise<{ sent: number; failed: number; skipped?: string }> {
  const status = sendingStatus();
  if (!status.enabled) return { sent: 0, failed: 0, skipped: status.reason };
  const db = supabaseAdmin();
  const { data, error } = await db.rpc("claim_outbox", { batch: limit });
  if (error) throw new Error(`claim_outbox: ${error.message}`);
  let sent = 0, failed = 0;
  for (const m of (data || []) as OutboxRow[]) {
    const unsub = m.template === "launch_announcement" || m.template === "waitlist_confirm"
      ? { "List-Unsubscribe": `<${unsubscribeUrl(m.to_email, true)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
      : undefined;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `nlf-outbox-${m.id}` },
        body: JSON.stringify({ from: fromAddress(), to: [m.to_email], reply_to: replyTo(), subject: m.subject, html: m.html, text: m.text_body, headers: unsub }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`${res.status} ${body?.message || body?.name || "send failed"}`);
      await db.from("email_outbox").update({ status: "sent", sent_at: new Date().toISOString(), provider_message_id: body.id ?? null, last_error: null }).eq("id", m.id);
      sent++;
    } catch (e) {
      await db.from("email_outbox").update({ status: "failed", last_error: String((e as Error).message).slice(0, 500) }).eq("id", m.id);
      failed++;
    }
  }
  return { sent, failed };
}

/* ---------- Unsubscribe links (donor waitlist) ---------- */

// The page asks for a click (so link scanners can't unsubscribe people); the API URL is for
// mail apps' one-click unsubscribe button (RFC 8058).
export function unsubscribeUrl(email: string, oneClick = false): string {
  const e = email.trim().toLowerCase();
  return `${siteUrl()}${oneClick ? "/api/unsubscribe" : "/unsubscribe"}?e=${encodeURIComponent(e)}&t=${sign("unsubscribe", e)}`;
}

export function unsubscribeValid(email: string, token: string): boolean {
  return verifySignature("unsubscribe", email.trim().toLowerCase(), token);
}
