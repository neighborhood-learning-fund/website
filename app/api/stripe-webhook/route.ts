import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase";
import { formatDonorNumber } from "@/lib/donorNumber";
import { org } from "@/lib/config";
import { queueReceipt } from "@/lib/notify";
import { alertStaff } from "@/lib/email/outbox";

export const runtime = "nodejs";

// Stripe events to enable on this endpoint:
//   checkout.session.completed
//   checkout.session.async_payment_succeeded   (bank transfers settle a few days later)
//   checkout.session.async_payment_failed
//   charge.refunded                           (refunds made in the Stripe dashboard)

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return new Response("Not configured", { status: 500 });

  const stripe = new Stripe(key);
  const raw = await req.text();
  const sig = req.headers.get("stripe-signature") || "";

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  const db = supabaseAdmin();

  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const m = s.metadata || {};
    const email = (m.email || s.customer_details?.email || "").toLowerCase();

    // Find or create the donor.
    const { data: existing } = await db
      .from("donors")
      .select("id, sequence, donor_number")
      .eq("email", email)
      .eq("first_name", m.first_name)
      .eq("last_name", m.last_name)
      .maybeSingle();

    let donorId = existing?.id as number | undefined;
    if (!donorId) {
      const { data: created, error } = await db
        .from("donors")
        .insert({
          first_name: m.first_name,
          last_name: m.last_name,
          email,
          address: s.customer_details?.address ?? null,
        })
        .select("id, sequence")
        .single();
      if (error || !created) return new Response("Donor insert failed", { status: 500 });
      donorId = created.id;
      const num = formatDonorNumber({ ein: org.ein, sequence: created.sequence, taxYear: Number(m.tax_year) });
      if (num) await db.from("donors").update({ donor_number: num }).eq("id", created.id);
    }

    const paid = s.payment_status === "paid";
    // Stripe can resend this event or deliver it after a bank transfer has already cleared (or been refunded),
    // so never move an existing gift backward: only pending -> paid.
    const { data: prior } = await db.from("donations").select("id, status").eq("stripe_session_id", s.id).maybeSingle();
    if (prior) {
      if (prior.status === "pending" && paid) {
        await db.from("donations").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", prior.id).eq("status", "pending");
      }
      if (paid || prior.status === "paid") await queueReceipt(prior.id);
      return new Response("ok");
    }
    const { data: saved, error: insErr } = await db.from("donations").insert({
      donor_id: donorId,
      stripe_session_id: s.id,
      stripe_payment_intent: typeof s.payment_intent === "string" ? s.payment_intent : null,
      amount_cents: s.amount_total ?? 0,
      payment_method: s.payment_method_types?.[0] ?? null,
      status: paid ? "paid" : "pending",
      tax_year: Number(m.tax_year),
      intends_credit: m.intends_credit === "true",
      no_designation: m.no_designation === "true",
      paid_at: paid ? new Date().toISOString() : null,
    }).select("id").single();
    if (insErr || !saved) return new Response("Donation insert failed", { status: 500 });   // Stripe retries
    if (paid) await queueReceipt(saved.id);
  }

  if (event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object as Stripe.Checkout.Session;
    const { data: row } = await db.from("donations").select("id, status").eq("stripe_session_id", s.id).maybeSingle();
    if (!row) return new Response("Donation not recorded yet", { status: 500 });   // Stripe retries after "completed" arrives
    if (row.status === "pending") {
      await db.from("donations").update({ status: "paid", paid_at: new Date().toISOString(), payment_method: "us_bank_account" }).eq("id", row.id).eq("status", "pending");
    }
    if (row.status === "pending" || row.status === "paid") await queueReceipt(row.id);
  }

  if (event.type === "checkout.session.async_payment_failed") {
    const s = event.data.object as Stripe.Checkout.Session;
    await db.from("donations").update({ status: "failed" }).eq("stripe_session_id", s.id).eq("status", "pending");
  }

  // A refund made in the Stripe dashboard. Full refunds are marked refunded, so they drop out of
  // year-end acknowledgments and the 90 percent test. Partial refunds are flagged for staff to handle.
  if (event.type === "charge.refunded") {
    const c = event.data.object as Stripe.Charge;
    const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id;
    if (pi) {
      const { data: row } = await db.from("donations").select("id, amount_cents, status, tax_year").eq("stripe_payment_intent", pi).maybeSingle();
      if (row) {
        const full = c.amount_refunded >= c.amount;
        if (full) await db.from("donations").update({ status: "refunded" }).eq("id", row.id);
        await alertStaff(full ? "A gift was refunded" : "A gift was partly refunded: update its records", [
          ["Gift", `#${row.id}, tax year ${row.tax_year}`],
          ["Amount", `$${(row.amount_cents / 100).toFixed(2)}`],
          ["Refunded", `$${(c.amount_refunded / 100).toFixed(2)}`],
        ], "/admin/donors", `alert:refund:${c.id}:${c.amount_refunded}`);
      }
    }
  }

  return new Response("ok");
}
