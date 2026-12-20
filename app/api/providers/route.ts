import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: "Invalid request." }, { status: 400 });

  const business = String(b.businessName || "").trim();
  const contact = String(b.contactName || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  if (!business || !contact || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ error: "Please fill in the business name, contact and email." }, { status: 400 });
  }
  if (b.attestsScreening !== true) {
    return Response.json({ error: "Providers must confirm they screen staff who work with students." }, { status: 400 });
  }

  const { error } = await supabaseAdmin().from("provider_interest").insert({
    business_name: business,
    contact_name: contact,
    email,
    website: String(b.website || "").slice(0, 200) || null,
    services: String(b.services || "").slice(0, 1000) || null,
    counties: String(b.counties || "").slice(0, 300) || null,
    attests_screening: true,
  });
  if (error) return Response.json({ error: "Could not save. Please email us instead." }, { status: 500 });
  return Response.json({ ok: true });
}
