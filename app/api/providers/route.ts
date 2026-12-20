import { logSignup } from "@/lib/ab";
import { onlineTutoringAllowed } from "@/lib/config";
import { BOROUGHS, GRADE_BANDS, SUBJECTS, formatsFor } from "@/lib/programs";
import { onProviderApplication } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const pickList = (v: unknown, allowed: readonly string[]) =>
  Array.isArray(v) ? v.map(String).filter((x) => allowed.includes(x)) : [];
const money = (v: unknown) => {
  const n = Number(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 && n < 10000 ? Math.round(n * 100) / 100 : null;
};

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: "Invalid request." }, { status: 400 });

  const business = clip(b.businessName, 160);
  const contact = clip(b.contactName, 120);
  const email = clip(b.email, 200).toLowerCase();
  const address = clip(b.address, 300);
  const qualifications = clip(b.tutorQualifications, 2000);
  if (!business || !contact || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !address) {
    return Response.json({ error: "Please fill in the name, contact, email and session address." }, { status: 400 });
  }
  if (!qualifications) {
    return Response.json({ error: "Please describe your tutors' qualifications." }, { status: 400 });
  }
  if (b.attestsScreening !== true || b.hasInsurance !== true || b.sessionsOutsideHome !== true || b.acceptsTerms !== true) {
    return Response.json({ error: "Please confirm all four statements." }, { status: 400 });
  }
  const boroughs = pickList(b.boroughs, BOROUGHS);
  if (boroughs.length === 0) {
    return Response.json({ error: "Please choose at least one borough." }, { status: 400 });
  }
  const tutorCount = Number(String(b.tutorCount ?? "").replace(/[^0-9]/g, ""));

  const { data, error } = await supabaseAdmin().from("provider_interest").insert({
    business_name: business,
    contact_name: contact,
    email,
    phone: clip(b.phone, 40) || null,
    website: clip(b.website, 200) || null,
    address,
    services: clip(b.services, 1000) || null,
    counties: boroughs.join(", "),
    boroughs,
    subjects: pickList(b.subjects, SUBJECTS),
    grades: pickList(b.grades, GRADE_BANDS),
    formats: pickList(b.formats, formatsFor(onlineTutoringAllowed())),
    languages: clip(b.languages, 200) || null,
    tutor_count: Number.isFinite(tutorCount) && tutorCount > 0 ? Math.min(tutorCount, 10000) : null,
    tutor_qualifications: qualifications,
    rate_private_one_on_one: money(b.rateOneOnOne),
    rate_private_group: money(b.rateGroup),
    attests_screening: true,
    has_insurance: true,
    sessions_outside_home: true,
    accepts_terms: true,
  }).select("id").single();
  if (error || !data) return Response.json({ error: "Could not save. Please email us instead." }, { status: 500 });
  await logSignup(req, "provider_application");
  await onProviderApplication(data.id, { name: contact, email, business, boroughs });
  return Response.json({ ok: true });
}
