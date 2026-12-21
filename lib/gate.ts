import { supabaseAdmin } from "@/lib/supabase";
import { donationsOpen } from "@/lib/config";

// Donation gate. Federal law (IRC 25F) requires scholarships for at least 10 students who don't all
// attend the same school. So donations stay closed, even after New York lists the fund and
// DONATIONS_OPEN is on, until at least that many income-verified, eligible students at 2+ schools
// are in hand. The board can raise the bar with DONATION_GATE_MIN_STUDENTS in Vercel; it can never go below 10.

export const LEGAL_MIN_STUDENTS = 10;
export const MIN_SCHOOLS = 2;
export function gateMinStudents() {
  const n = Number(process.env.DONATION_GATE_MIN_STUDENTS);
  return Number.isInteger(n) && n > LEGAL_MIN_STUDENTS ? n : LEGAL_MIN_STUDENTS;
}

// Statuses that mean staff verified income and marked the family eligible.
const READY = ["eligible", "waitlisted", "awarded"];

export type FamilyReadiness = { students: number; schools: number; minStudents: number; ready: boolean; error?: boolean };

export async function familyReadiness(): Promise<FamilyReadiness> {
  const minStudents = gateMinStudents();
  let data: { students: unknown }[] | null = null, error: unknown = null;
  try {
    ({ data, error } = await supabaseAdmin().from("family_applications").select("students").in("status", READY));
  } catch (e) {
    error = e;
  }
  // If the count can't be read, fail closed: donations stay shut.
  if (error) return { students: 0, schools: 0, minStudents, ready: false, error: true };
  const schools = new Set<string>();
  let students = 0;
  for (const a of data || []) {
    for (const s of (a.students as { school?: string }[]) || []) {
      students++;
      // "P.S. 1" and "PS 1" count as one school. Erring this way can only keep the gate shut, never open it early.
      const k = String(s.school ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (k) schools.add(k);
    }
  }
  return { students, schools: schools.size, minStudents, ready: students >= minStudents && schools.size >= MIN_SCHOOLS };
}

export type DonationGate = FamilyReadiness & { switchOn: boolean; accepting: boolean };

// Accept gifts only when the legal switches are on AND enough eligible students are confirmed.
export async function donationGate(): Promise<DonationGate> {
  const switchOn = donationsOpen();
  const r = await familyReadiness();
  return { ...r, switchOn, accepting: switchOn && r.ready };
}
