import { logSignup } from "@/lib/ab";
import { familyApplicationsOpen } from "@/lib/config";
import { BOROUGHS, INCOME_BANDS, SUBJECTS } from "@/lib/programs";
import { approvedProviderIds } from "@/lib/providers";
import { onFamilyApplication } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const GRADES = new Set(["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
const SCHOOL_TYPES = new Set(["Public", "Charter", "Private", "Home"]);
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function POST(req: Request) {
  if (!familyApplicationsOpen()) {
    return Response.json({ error: "Applications open in spring 2027." }, { status: 403 });
  }
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: "Invalid request." }, { status: 400 });

  const parent = clip(b.parentName, 120);
  const email = clip(b.email, 200).toLowerCase();
  const address = clip(b.address, 300);
  const borough = clip(b.borough, 40);
  const householdSize = Number(b.householdSize);
  const incomeBand = clip(b.incomeBand, 60);

  if (!parent || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !address) {
    return Response.json({ error: "Please fill in your name, email and address." }, { status: 400 });
  }
  if (!(BOROUGHS as readonly string[]).includes(borough)) {
    return Response.json({ error: "Please choose your borough." }, { status: 400 });
  }
  if (!(householdSize >= 1 && householdSize <= 20)) {
    return Response.json({ error: "Please choose your household size." }, { status: 400 });
  }
  if (!(INCOME_BANDS as readonly string[]).includes(incomeBand)) {
    return Response.json({ error: "Please choose your household income." }, { status: 400 });
  }
  if (b.attestsTrue !== true) {
    return Response.json({ error: "Please confirm the statement before submitting." }, { status: 400 });
  }

  const rawStudents = Array.isArray(b.students) ? b.students.slice(0, 6) : [];
  const students = rawStudents.map((s: any) => ({
    first_name: clip(s?.firstName, 60),
    grade: clip(s?.grade, 3),
    school: clip(s?.school, 160),
    school_type: clip(s?.schoolType, 20),
    subjects: Array.isArray(s?.subjects)
      ? s.subjects.map(String).filter((x: string) => (SUBJECTS as readonly string[]).includes(x))
      : [],
  }));
  if (
    students.length === 0 ||
    students.some((s: any) => !s.first_name || !GRADES.has(s.grade) || !s.school || !SCHOOL_TYPES.has(s.school_type))
  ) {
    return Response.json({ error: "Please fill in each child's name, grade and school." }, { status: 400 });
  }

  // Only providers that are approved and taking students can be chosen.
  const allowed = await approvedProviderIds();
  const pick = (v: unknown) => {
    const n = Number(v);
    return Number.isInteger(n) && allowed.has(n) ? n : null;
  };
  const choice1 = pick(b.providerChoice1);
  const choice2 = choice1 ? pick(b.providerChoice2) : null;

  const { data, error } = await supabaseAdmin().from("family_applications").insert({
    parent_name: parent,
    email,
    phone: clip(b.phone, 40) || null,
    address,
    borough,
    household_size: householdSize,
    income_band: incomeBand,
    language: clip(b.language, 40) || null,
    students,
    provider_choice_1: choice1,
    provider_choice_2: choice2 !== choice1 ? choice2 : null,
    notes: clip(b.notes, 2000) || null,
    attests_true: true,
  }).select("id").single();
  if (error || !data) return Response.json({ error: "Could not save. Please email us instead." }, { status: 500 });
  await logSignup(req, "family_application");
  await onFamilyApplication(data.id, { name: parent, email, borough, students: students.map((s: any) => s.first_name) });
  return Response.json({ ok: true });
}
