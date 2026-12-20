import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase";
import { formatDonorNumber } from "@/lib/donorNumber";
import { org } from "@/lib/config";
import { queueReceipt } from "@/lib/notify";

export const runtime = "nodejs";

// Stripe events to enable on this endpoint:
//   checkout.session.completed
//   checkout.session.async_payment_succeeded   (bank transfers settle a few days later)
//   checkout.session.async_payment_failed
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
    const { data: saved } = await db.from("donations").upsert(
      {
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
      },
      { onConflict: "stripe_session_id" }
    ).select("id").single();
    if (paid && saved) await queueReceipt(saved.id);
  }

  if (event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object as Stripe.Checkout.Session;
    const { data: saved } = await db
      .from("donations")
      .update({ status: "paid", paid_at: new Date().toISOString(), payment_method: "us_bank_account" })
      .eq("stripe_session_id", s.id)
      .select("id")
      .maybeSingle();
    if (saved) await queueReceipt(saved.id);
  }

  if (event.type === "checkout.session.async_payment_failed") {
    const s = event.data.object as Stripe.Checkout.Session;
    await db.from("donations").update({ status: "failed" }).eq("stripe_session_id", s.id);
  }

  return new Response("ok");
}
