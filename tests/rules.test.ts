// Run: npm test   (uses Node's built-in test runner; no extra packages)
import { test } from "node:test";
import assert from "node:assert/strict";
import { eligibilityProblems, fundingCutline, programWarnings, rankCandidates, schoolYearRange, validAwardAmount, defaultIncomeLimit } from "../lib/rules/scholarship.ts";
import { checkInvoice, ninetyPercentShortfall, rateFor } from "../lib/rules/invoice.ts";

const c = (o: Partial<Parameters<typeof rankCandidates>[0][number]> & { applicationId: number }) => ({
  studentIndex: 0, priorRecipient: false, siblingOfRecipient: false, schoolType: "Public",
  verifiedIncome: 50000, incomeLimit: 100000, lotteryNumber: 0.5, ...o,
});

test("ranking: prior recipients, then siblings, then everyone else", () => {
  const r = rankCandidates([c({ applicationId: 1 }), c({ applicationId: 2, siblingOfRecipient: true }), c({ applicationId: 3, priorRecipient: true })]);
  assert.deepEqual(r.map((x) => x.applicationId), [3, 2, 1]);
});

test("ranking: public and charter before private, then lower income share, then lottery", () => {
  const r = rankCandidates([
    c({ applicationId: 1, schoolType: "Private", verifiedIncome: 10000 }),
    c({ applicationId: 2, schoolType: "Public", verifiedIncome: 90000 }),
    c({ applicationId: 3, schoolType: "Charter", verifiedIncome: 40000 }),
    c({ applicationId: 4, schoolType: "Public", verifiedIncome: 40000, lotteryNumber: 0.1 }),
  ]);
  assert.deepEqual(r.map((x) => x.applicationId), [4, 3, 2, 1]);
});

test("ranking compares income relative to each family's limit", () => {
  const r = rankCandidates([
    c({ applicationId: 1, verifiedIncome: 60000, incomeLimit: 100000 }),   // 60%
    c({ applicationId: 2, verifiedIncome: 90000, incomeLimit: 200000 }),   // 45%
  ]);
  assert.deepEqual(r.map((x) => x.applicationId), [2, 1]);
});

test("cutline stops at the first student who doesn't fit (no skipping)", () => {
  const ranked = [170000, 170000, 50000];
  assert.deepEqual(fundingCutline(ranked, (x) => x, 300000), { funded: 1, usedCents: 170000, remainingCents: 130000 });
  assert.equal(fundingCutline(ranked, (x) => x, 0).funded, 0);
});

test("eligibility", () => {
  const ok = { verifiedIncome: 80000, incomeLimit: 100000, householdSize: 4, disqualifiedPerson: false, documentsReceived: true };
  assert.deepEqual(eligibilityProblems(ok), []);
  assert.ok(eligibilityProblems({ ...ok, verifiedIncome: 100001 }).some((p) => p.includes("above")));
  assert.deepEqual(eligibilityProblems({ ...ok, verifiedIncome: 100000 }), []);
  assert.ok(eligibilityProblems({ ...ok, disqualifiedPerson: true }).length === 1);
  assert.ok(eligibilityProblems({ ...ok, documentsReceived: false }).length === 1);
  assert.ok(eligibilityProblems({ ...ok, incomeLimit: null }).length >= 1);
});

test("award caps and program warnings", () => {
  assert.ok(validAwardAmount(170000));
  assert.ok(!validAwardAmount(170001));
  assert.ok(!validAwardAmount(0));
  assert.equal(programWarnings(Array.from({ length: 10 }, (_, i) => ({ school: `PS ${i % 2}` }))).length, 0);
  assert.equal(programWarnings(Array.from({ length: 12 }, () => ({ school: "PS 1" }))).length, 1);
  assert.equal(programWarnings([{ school: "PS 1" }, { school: "PS 2" }]).length, 1);
});

test("school year range and income limit lookup", () => {
  assert.deepEqual(schoolYearRange("2027-28"), { start: "2027-07-01", end: "2028-06-30" });
  assert.equal(schoolYearRange("2027-29"), null);
  assert.equal(defaultIncomeLimit("2027-28", 4), null);
});

const award = { id: 7, providerId: 1, status: "active", remainingCents: 20000, schoolYearStart: "2027-07-01", schoolYearEnd: "2028-06-30", label: "Ana" };
const base = { providerId: 1, periodMonth: "2027-10", today: "2027-10-20", awards: [award], rates: { oneOnOneCents: 8000, groupCents: null }, alreadyBilled: [] };

test("invoice: rates use the provider's rate, never above the cap", () => {
  assert.equal(rateFor("one_on_one", { oneOnOneCents: 12000, groupCents: null }), 9000);
  assert.equal(rateFor("one_on_one", { oneOnOneCents: 8000, groupCents: null }), 8000);
  assert.equal(rateFor("small_group", { oneOnOneCents: null, groupCents: null }), 4500);
});

test("invoice: valid invoice totals correctly", () => {
  const r = checkInvoice({ ...base, lines: [{ awardId: 7, sessionDate: "2027-10-05", hours: 1.5, format: "one_on_one" }, { awardId: 7, sessionDate: "2027-10-12", hours: 1, format: "small_group" }] });
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.totalCents, 12000 + 4500);
});

test("invoice: rejects overspending, wrong provider, future dates, duplicates and bad hours", () => {
  const bad = (lines: any[], extra: any = {}) => { const r = checkInvoice({ ...base, ...extra, lines }); assert.ok(!r.ok); return r.ok ? [] : r.errors; };
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 3, format: "one_on_one" }]);                          // $240 > $200 left
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 1, format: "one_on_one" }], { providerId: 2 });        // not their student
  bad([{ awardId: 7, sessionDate: "2027-10-25", hours: 1, format: "one_on_one" }]);                          // future
  bad([{ awardId: 7, sessionDate: "2027-09-30", hours: 1, format: "one_on_one" }]);                          // outside month
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 1, format: "one_on_one" }, { awardId: 7, sessionDate: "2027-10-05", hours: 1, format: "one_on_one" }]);
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 1, format: "one_on_one" }], { alreadyBilled: [{ awardId: 7, sessionDate: "2027-10-05" }] });
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 0.3, format: "one_on_one" }]);
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 9, format: "one_on_one" }]);
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 1, format: "online" }]);
  bad([{ awardId: 7, sessionDate: "2027-10-05", hours: 1, format: "one_on_one" }], { awards: [{ ...award, status: "approved" }] });
  bad([]);
});

test("90 percent shortfall", () => {
  assert.equal(ninetyPercentShortfall(100000, 90000), 0);
  assert.equal(ninetyPercentShortfall(100000, 80000), 10000);
  assert.equal(ninetyPercentShortfall(0, 0), 0);
});
