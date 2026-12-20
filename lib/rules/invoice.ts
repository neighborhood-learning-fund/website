// Invoice checks for the provider portal. Pure functions only.
// Rate caps match lib/programs.ts RATE_CAPS and the provider agreement.

export const CAP_CENTS = { one_on_one: 9000, small_group: 4500 } as const;   // per hour; group is per student
export type Format = keyof typeof CAP_CENTS;
export const MAX_HOURS_PER_SESSION = 8;
export const MAX_LINES = 200;

export type AwardForInvoice = {
  id: number;
  providerId: number | null;
  status: string;
  remainingCents: number;
  schoolYearStart: string;   // YYYY-MM-DD
  schoolYearEnd: string;
  label: string;
};

export type LineInput = { awardId: number; sessionDate: string; hours: number; format: string; description?: string };
export type CheckedLine = LineInput & { format: Format; rateCents: number; amountCents: number };

export type ProviderRates = { oneOnOneCents: number | null; groupCents: number | null };

// Rate the fund pays: the provider's own approved rate, never above the board's cap.
export function rateFor(format: Format, rates: ProviderRates): number {
  const own = format === "one_on_one" ? rates.oneOnOneCents : rates.groupCents;
  return own && own > 0 ? Math.min(own, CAP_CENTS[format]) : CAP_CENTS[format];
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T12:00:00Z"));

// periodMonth is "YYYY-MM". today is "YYYY-MM-DD" (New York date).
export function checkInvoice(params: {
  providerId: number;
  periodMonth: string;
  today: string;
  lines: LineInput[];
  awards: AwardForInvoice[];
  rates: ProviderRates;
  alreadyBilled: { awardId: number; sessionDate: string }[];
}): { ok: true; lines: CheckedLine[]; totalCents: number } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const { providerId, periodMonth, today, lines, awards, rates, alreadyBilled } = params;
  if (!/^\d{4}-\d{2}$/.test(periodMonth)) return { ok: false, errors: ["Choose the month you are billing for."] };
  if (lines.length === 0) return { ok: false, errors: ["Add at least one session."] };
  if (lines.length > MAX_LINES) return { ok: false, errors: [`At most ${MAX_LINES} sessions per invoice.`] };

  const byId = new Map(awards.map((a) => [a.id, a]));
  const billed = new Set(alreadyBilled.map((b) => `${b.awardId}|${b.sessionDate}`));
  const seen = new Set<string>();
  const spend = new Map<number, number>();
  const out: CheckedLine[] = [];

  lines.forEach((l, i) => {
    const n = `Session ${i + 1}`;
    const a = byId.get(l.awardId);
    if (!a || a.providerId !== providerId) { errors.push(`${n}: that student is not assigned to you.`); return; }
    if (a.status !== "active") { errors.push(`${n}: ${a.label}'s scholarship is not active.`); return; }
    if (!isDate(l.sessionDate)) { errors.push(`${n}: enter the session date.`); return; }
    if (!l.sessionDate.startsWith(periodMonth)) errors.push(`${n}: the date is outside the month you are billing.`);
    if (l.sessionDate > today) errors.push(`${n}: you can only bill sessions that already happened.`);
    if (l.sessionDate < a.schoolYearStart || l.sessionDate > a.schoolYearEnd) errors.push(`${n}: the date is outside ${a.label}'s scholarship year.`);
    if (!(l.hours > 0 && l.hours <= MAX_HOURS_PER_SESSION) || Math.round(l.hours * 4) !== l.hours * 4) {
      errors.push(`${n}: hours must be between 0.25 and ${MAX_HOURS_PER_SESSION}, in quarter hours.`);
    }
    if (l.format !== "one_on_one" && l.format !== "small_group") { errors.push(`${n}: choose one-on-one or small group.`); return; }
    const key = `${l.awardId}|${l.sessionDate}`;
    if (seen.has(key)) errors.push(`${n}: ${a.label} is listed twice on ${l.sessionDate}.`);
    if (billed.has(key)) errors.push(`${n}: ${a.label}'s session on ${l.sessionDate} was already billed.`);
    seen.add(key);
    const rateCents = rateFor(l.format, rates);
    const amountCents = Math.round(rateCents * l.hours);
    spend.set(a.id, (spend.get(a.id) || 0) + amountCents);
    out.push({ ...l, format: l.format, rateCents, amountCents, description: (l.description || "").slice(0, 300) });
  });

  for (const [id, cents] of spend) {
    const a = byId.get(id)!;
    if (cents > a.remainingCents) {
      errors.push(`${a.label}: this invoice bills $${(cents / 100).toFixed(2)} but only $${(Math.max(0, a.remainingCents) / 100).toFixed(2)} is left on the scholarship.`);
    }
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, lines: out, totalCents: out.reduce((s, l) => s + l.amountCents, 0) };
}

// The 90 percent test: scholarships paid must be at least 90% of contributions received.
// Returns the shortfall in cents (0 = on track).
export function ninetyPercentShortfall(contributionsCents: number, scholarshipsCents: number): number {
  return Math.max(0, Math.ceil(contributionsCents * 0.9) - scholarshipsCents);
}
