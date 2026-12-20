import { logSignup } from "@/lib/ab";
import { onFamilyInterest } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

// Interest form only. Income documents are collected later through a secure upload,
// never through this endpoint.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: "Invalid request." }, { status: 400 });

  const parent = String(b.parentName || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const county = String(b.county || "").trim();
  const children = Number(b.children);
  if (!parent || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !county || !(children >= 1 && children <= 12)) {
    return Response.json({ error: "Please fill in your name, email, borough and number of children." }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin().from("family_interest").insert({
    parent_name: parent,
    email,
    phone: String(b.phone || "").slice(0, 40) || null,
    county,
    children,
    grades: String(b.grades || "").slice(0, 200) || null,
    school_type: String(b.schoolType || "").slice(0, 40) || null,
    services: Array.isArray(b.services) ? b.services.slice(0, 8).map(String) : [],
    language: String(b.language || "").slice(0, 40) || null,
    notes: String(b.notes || "").slice(0, 2000) || null,
  }).select("id").single();
  if (error || !data) return Response.json({ error: "Could not save. Please email us instead." }, { status: 500 });
  await logSignup(req, "family_interest");
  await onFamilyInterest(data.id, { name: parent, email, borough: county, children });
  return Response.json({ ok: true });
}
