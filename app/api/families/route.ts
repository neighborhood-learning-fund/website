import { logSignup } from "@/lib/ab";
import { onFamilyInterest } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase";
import { BOROUGHS, GRADES, HELP_TYPES, LANGUAGES } from "@/lib/programs";

const COUNTIES = new Set<string>([...BOROUGHS, "Outside New York City"]);
const GRADE_SET = new Set<string>(GRADES);

export const runtime = "nodejs";

// Interest form only. Income documents are collected later through a secure upload,
// never through this endpoint.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: "Invalid request." }, { status: 400 });

  const parent = String(b.parentName || "").trim().slice(0, 120);
  const email = String(b.email || "").trim().toLowerCase().slice(0, 200);
  const county = String(b.county || "").trim();
  const children = Number(b.children);
  if (!parent || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !COUNTIES.has(county) || !(Number.isInteger(children) && children >= 1 && children <= 6)) {
    return Response.json({ error: "Please fill in your name, email, borough and number of children." }, { status: 400 });
  }
  // One grade per child, chosen from the list (K-12), so the data stays consistent.
  const grades: string[] = Array.isArray(b.grades) ? b.grades.map((g: unknown) => String(g)) : [];
  if (grades.length !== children || grades.some((g) => !GRADE_SET.has(g))) {
    return Response.json({ error: "Please choose a grade for each child." }, { status: 400 });
  }
  const language = (LANGUAGES as readonly string[]).includes(String(b.language)) ? String(b.language) : null;

  const { data, error } = await supabaseAdmin().from("family_interest").insert({
    parent_name: parent,
    email,
    phone: String(b.phone || "").slice(0, 40) || null,
    county,
    children,
    grades: grades.join(", "),
    school_type: String(b.schoolType || "").slice(0, 40) || null,
    services: Array.isArray(b.services) ? b.services.map(String).filter((s: string) => (HELP_TYPES as readonly string[]).includes(s)) : [],
    language,
    notes: String(b.notes || "").slice(0, 2000) || null,
  }).select("id").single();
  if (error || !data) return Response.json({ error: "Could not save. Please email us instead." }, { status: 500 });
  await logSignup(req, "family_interest");
  await onFamilyInterest(data.id, { name: parent, email, borough: county, children });
  return Response.json({ ok: true });
}
