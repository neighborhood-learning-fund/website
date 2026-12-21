import { logSignup } from "@/lib/ab";
import Stripe from "stripe";
import { org, siteUrl } from "@/lib/config";
import { donationGate } from "@/lib/gate";

export const runtime = "nodejs";

type Body = {
  amount: number;
  firstName: string;
  lastName: string;
  email: string;
  intendsCredit: boolean;
  noDesignation: boolean;
};

export async function POST(req: Request) {
  const gate = await donationGate();
  if (!gate.switchOn) {
    return Response.json({ error: "Donations open once New York publishes its approved list." }, { status: 403 });
  }
  if (!gate.ready) {
    return Response.json({ error: "Donations open once our first families are confirmed for tutoring. Join the waitlist and we'll email you." }, { status: 403 });
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const amount = Math.round(Number(body.amount) * 100);
  const first = String(body.firstName || "").trim();
  const last = String(body.lastName || "").trim();
  const email = String(body.email || "").trim().toLowerCase();

  if (!first || !last || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ error: "Please enter your full name and a valid email." }, { status: 400 });
  }
  if (!Number.isFinite(amount) || amount < 1000 || amount > 10_000_000) {
    return Response.json({ error: "Gifts must be between $10 and $100,000." }, { status: 400 });
  }
  if (!body.intendsCredit || !body.noDesignation) {
    return Response.json({ error: "Please confirm both statements before giving." }, { status: 400 });
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return Response.json({ error: "Payments are not configured." }, { status: 500 });
  const stripe = new Stripe(key);
  // Tax year in New York time, so a gift at 11 p.m. on December 31 counts for that year (the server runs on UTC).
  const taxYear = Number(new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" }).slice(0, 4));

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    submit_type: "donate",
    // Bank transfer first: $5 max fee per gift vs. about $37.70 by card on $1,700.
    payment_method_types: ["us_bank_account", "card"],
    customer_email: email,
    billing_address_collection: "required",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: amount,
          product_data: {
            name: `${org.name} scholarship contribution`,
            description: "Qualified cash contribution intended for the Federal Scholarship Tax Credit (IRC §25F).",
          },
        },
      },
    ],
    metadata: {
      first_name: first,
      last_name: last,
      email,
      tax_year: String(taxYear),
      intends_credit: "true",
      no_designation: "true",
    },
    success_url: `${siteUrl()}/donate/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/donate`,
  });

  await logSignup(req, "checkout_started");
  return Response.json({ url: session.url });
}
