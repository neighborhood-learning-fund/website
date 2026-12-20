// Scholarship rules. Pure functions only (no database), so they can be unit tested.
// Policy source: Scholarship Policy in Drive (01 Formation and governance) and the board consent.

export const AWARD_CAP_CENTS = 170000;          // $1,700 per student per school year
export const MIN_STUDENTS = 10;                 // must serve at least 10 students...
export const VERIFICATION_LINK_DAYS = 30;
export const RECONSIDERATION_DAYS = 30;

// School year window used for sessions and invoices: July 1 to June 30.
export function schoolYearRange(schoolYear: string): { start: string; end: string } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(schoolYear);
  if (!m) return null;
  const y = Number(m[1]);
  if ((y + 1) % 100 !== Number(m[2])) return null;
  return { start: `${y}-07-01`, end: `${y + 1}-06-30` };
}

// Household income limit: 300% of area median gross income (IRC 25F(c)(4)).
// Fill INCOME_LIMITS once the board adopts the figures for the school year
// (household size -> dollars). Until then staff enter the limit on each application.
export const INCOME_LIMITS: Record<string, Record<number, number>> = {};

export function defaultIncomeLimit(schoolYear: string, householdSize: number): number | null {
  const table = INCOME_LIMITS[schoolYear];
  if (!table) return null;
  if (table[householdSize] != null) return table[householdSize];
  const sizes = Object.keys(table).map(Number).sort((a, b) => a - b);
  const largest = sizes[sizes.length - 1];
  return householdSize > largest ? table[largest] : null;
}

export type EligibilityInput = {
  verifiedIncome: number | null;
  incomeLimit: number | null;
  householdSize: number | null;
  disqualifiedPerson: boolean;
  documentsReceived: boolean;
};

// Returns the reasons an application cannot be found eligible (empty = eligible).
export function eligibilityProblems(x: EligibilityInput): string[] {
  const p: string[] = [];
  if (!x.documentsReceived) p.push("No income documents received yet.");
  if (x.verifiedIncome == null || !(x.verifiedIncome >= 0)) p.push("Enter the verified household income.");
  if (!x.householdSize || x.householdSize < 1) p.push("Enter the verified household size.");
  if (x.incomeLimit == null || !(x.incomeLimit > 0)) p.push("Enter the income limit for this household size.");
  if (x.verifiedIncome != null && x.incomeLimit != null && x.incomeLimit > 0 && x.verifiedIncome > x.incomeLimit) {
    p.push("Verified income is above the limit.");
  }
  if (x.disqualifiedPerson) p.push("Student is related to a disqualified person (board member, officer or major donor).");
  return p;
}

export type Candidate = {
  applicationId: number;
  studentIndex: number;
  priorRecipient: boolean;
  siblingOfRecipient: boolean;
  schoolType: string;              // "Public", "Charter", "Private", "Home"
  verifiedIncome: number;
  incomeLimit: number;
  lotteryNumber: number;           // random, fixed at application time
};

export function tierOf(c: Pick<Candidate, "priorRecipient" | "siblingOfRecipient">): 1 | 2 | 3 {
  return c.priorRecipient ? 1 : c.siblingOfRecipient ? 2 : 3;
}

const isPublic = (t: string) => t === "Public" || t === "Charter";   // charter schools are public schools in NY

// Priority order from the Scholarship Policy:
//  1. students who received a scholarship last year
//  2. siblings of current recipients
//  3. everyone else
// Within each group: public school students first, then lowest income relative to the limit,
// then the random number drawn when the application came in.
export function rankCandidates<T extends Candidate>(list: T[]): T[] {
  return [...list].sort((a, b) =>
    tierOf(a) - tierOf(b) ||
    Number(isPublic(b.schoolType)) - Number(isPublic(a.schoolType)) ||
    a.verifiedIncome / a.incomeLimit - b.verifiedIncome / b.incomeLimit ||
    a.lotteryNumber - b.lotteryNumber ||
    a.applicationId - b.applicationId ||
    a.studentIndex - b.studentIndex
  );
}

// Marks which ranked students fit within the money available.
// Stops at the first student who does not fit, so nobody is skipped over out of order.
export function fundingCutline<T>(ranked: T[], amountOf: (x: T) => number, availableCents: number) {
  let used = 0;
  let funded = 0;
  for (const r of ranked) {
    const a = amountOf(r);
    if (used + a > availableCents) break;
    used += a;
    funded++;
  }
  return { funded, usedCents: used, remainingCents: availableCents - used };
}

// Program-level checks the board should see before approving the list.
export function programWarnings(awards: { school: string | null }[]): string[] {
  const w: string[] = [];
  if (awards.length < MIN_STUDENTS) w.push(`Only ${awards.length} students approved; the program must serve at least ${MIN_STUDENTS}.`);
  const schools = new Set(awards.map((a) => (a.school || "").trim().toLowerCase()).filter(Boolean));
  if (awards.length > 0 && schools.size < 2) w.push("All approved students attend the same school; scholarships cannot go to students at only one school.");
  return w;
}

export function validAwardAmount(cents: number): boolean {
  return Number.isInteger(cents) && cents > 0 && cents <= AWARD_CAP_CENTS;
}
