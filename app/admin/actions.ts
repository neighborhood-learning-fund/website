"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffOrThrow } from "@/lib/admin";
import { audit } from "@/lib/audit";
import { donationsOpen, org, siteUrl } from "@/lib/config";
import { queueEmail, sendQueued, unsubscribeUrl, deliverSoon } from "@/lib/email/outbox";
import * as T from "@/lib/email/templates";
import { appRef } from "@/lib/notify";
import { newToken } from "@/lib/security";
import { invoiceFullyConfirmed } from "@/lib/confirmations";
import { fundsForAwards } from "@/lib/funds";
import { familyReadiness, MIN_SCHOOLS } from "@/lib/gate";
import { supabaseAdmin } from "@/lib/supabase";
import { BOROUGHS } from "@/lib/programs";
import { dateShort, toCents } from "@/lib/format";
import { AWARD_CAP_CENTS, RECONSIDERATION_DAYS, VERIFICATION_LINK_DAYS, eligibilityProblems, validAwardAmount } from "@/lib/rules/scholarship";

/* ---------- helpers ---------- */

const db = () => supabaseAdmin();
const str = (f: FormData, k: string, n = 2000) => String(f.get(k) ?? "").trim().slice(0, n);
const num = (f: FormData, k: string) => { const v = Number(String(f.get(k) ?? "").replace(/[^0-9.\-]/g, "")); return Number.isFinite(v) ? v : NaN; };
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
const id = (f: FormData, k = "id") => { const v = Number(f.get(k)); if (!Number.isInteger(v) || v < 1) throw new Error("Bad id"); return v; };

function back(path: string, kind: "ok" | "err", msg: string): never {
  revalidatePath(path.split("?")[0]);
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${kind}=${encodeURIComponent(msg)}`);
}
const now = () => new Date().toISOString();

/* ---------- Families (interest list) ---------- */

export async function updateFamilyInterest(f: FormData) {
  const staff = await staffOrThrow();
  const rowId = id(f);
  const status = str(f, "status", 20);
  if (!["new", "contacted", "applied", "archived"].includes(status)) back("/admin/families", "err", "Unknown status.");
  const { error } = await db().from("family_interest").update({ status, staff_notes: str(f, "notes") || null }).eq("id", rowId);
  if (error) back("/admin/families", "err", error.message);
  await audit(staff, "updated_family_interest", "family_interest", rowId, { status });
  back("/admin/families", "ok", "Saved.");
}

/* ---------- Applications ---------- */

async function loadApp(appId: number) {
  const { data } = await db().from("family_applications").select("*").eq("id", appId).maybeSingle();
  if (!data) throw new Error("Application not found");
  return data;
}

export async function requestVerification(f: FormData) {
  const staff = await staffOrThrow();
  const appId = id(f);
  const path = `/admin/applications/${appId}`;
  const a = await loadApp(appId);
  if (["awarded", "withdrawn", "declined", "ineligible"].includes(a.status)) back(path, "err", `Can't request documents for an application that is ${a.status}.`);
  const { token, hash } = newToken();
  const expires = new Date(Date.now() + VERIFICATION_LINK_DAYS * 864e5).toISOString();
  const { error } = await db().from("family_applications").update({
    verification_token_hash: hash, verification_expires_at: expires, verification_requested_at: now(),
    status: a.status === "submitted" ? "verification_requested" : a.status,
  }).eq("id", appId);
  if (error) back(path, "err", error.message);
  await queueEmail({
    to: a.email, template: "verification_request",
    email: T.verificationRequest({ name: a.parent_name, link: `${siteUrl()}/verify/${token}`, days: VERIFICATION_LINK_DAYS, reference: appRef(appId) }),
    dedupeKey: `verification:${appId}:${hash.slice(0, 16)}`, related: { table: "family_applications", id: appId },
  });
  deliverSoon();
  await audit(staff, "requested_verification", "family_applications", appId);
  back(path, "ok", "Upload link created and emailed (queued). Any earlier link no longer works.");
}

export async function saveVerification(f: FormData) {
  const staff = await staffOrThrow();
  const appId = id(f);
  const path = `/admin/applications/${appId}`;
  const income = str(f, "verified_income") === "" ? null : num(f, "verified_income");
  const size = str(f, "verified_household_size") === "" ? null : num(f, "verified_household_size");
  const limit = str(f, "income_limit") === "" ? null : num(f, "income_limit");
  if ((income != null && !(income >= 0)) || (size != null && !(Number.isInteger(size) && size >= 1 && size <= 20)) || (limit != null && !(limit > 0))) {
    back(path, "err", "Check the income, household size and limit: numbers only.");
  }
  const { error } = await db().from("family_applications").update({
    verified_income: income, verified_household_size: size, income_limit: limit,
    prior_recipient: bool(f, "prior_recipient"), sibling_of_recipient: bool(f, "sibling_of_recipient"),
    disqualified_person: bool(f, "disqualified_person"), staff_notes: str(f, "staff_notes") || null,
    reviewed_by: staff, reviewed_at: now(),
  }).eq("id", appId);
  if (error) back(path, "err", error.message);
  await audit(staff, "saved_verification", "family_applications", appId, { income, size, limit });
  back(path, "ok", "Verification saved.");
}

export async function setEligibility(f: FormData) {
  const staff = await staffOrThrow();
  const appId = id(f);
  const path = `/admin/applications/${appId}`;
  const decision = str(f, "decision", 20);
  const a = await loadApp(appId);
  if (["awarded", "withdrawn"].includes(a.status)) back(path, "err", `This application is already ${a.status}.`);
  const { count } = await db().from("verification_documents").select("id", { count: "exact", head: true }).eq("application_id", appId);

  if (decision === "eligible") {
    const problems = eligibilityProblems({
      verifiedIncome: a.verified_income == null ? null : Number(a.verified_income),
      incomeLimit: a.income_limit == null ? null : Number(a.income_limit),
      householdSize: a.verified_household_size, disqualifiedPerson: a.disqualified_person,
      documentsReceived: (count ?? 0) > 0 || bool(f, "documents_offline"),
    });
    if (problems.length) back(path, "err", problems.join(" "));
    await db().from("family_applications").update({ status: "eligible", decision_reason: null, reviewed_by: staff, reviewed_at: now() }).eq("id", appId);
    await audit(staff, "marked_eligible", "family_applications", appId, { documents_offline: bool(f, "documents_offline") });
    back(path, "ok", "Marked eligible. It now appears in the ranked list on the Awards page.");
  }
  if (decision === "ineligible" || decision === "declined") {
    const reason = str(f, "reason", 500);
    if (!reason) back(path, "err", "Write the reason the family will see.");
    await db().from("family_applications").update({ status: decision, decision_reason: reason, reviewed_by: staff, reviewed_at: now() }).eq("id", appId);
    if (bool(f, "notify")) {
      await queueEmail({
        to: a.email, template: "decision_ineligible",
        email: T.decisionIneligible({ name: a.parent_name, reason, reference: appRef(appId), days: RECONSIDERATION_DAYS }),
        dedupeKey: `decision:${appId}:${decision}`, related: { table: "family_applications", id: appId },
      });
      await db().from("family_applications").update({ decision_notified_at: now() }).eq("id", appId);
      deliverSoon();
    }
    await audit(staff, `marked_${decision}`, "family_applications", appId, { reason, notified: bool(f, "notify") });
    back(path, "ok", `Marked ${decision}.${bool(f, "notify") ? " Email queued." : ""}`);
  }
  if (decision === "withdrawn") {
    await db().from("family_applications").update({ status: "withdrawn", reviewed_by: staff, reviewed_at: now() }).eq("id", appId);
    await db().from("awards").update({ status: "cancelled" }).eq("application_id", appId).in("status", ["proposed", "approved"]);
    await audit(staff, "marked_withdrawn", "family_applications", appId);
    back(path, "ok", "Marked withdrawn.");
  }
  if (decision === "reopen") {
    await db().from("family_applications").update({ status: (count ?? 0) > 0 ? "documents_received" : "submitted", decision_reason: null }).eq("id", appId);
    await audit(staff, "reopened", "family_applications", appId);
    back(path, "ok", "Reopened for review.");
  }
  back(path, "err", "Unknown decision.");
}

export async function proposeAward(f: FormData) {
  const staff = await staffOrThrow();
  const appId = id(f);
  const path = `/admin/applications/${appId}`;
  const idx = Number(f.get("student_index"));
  const providerId = Number(f.get("provider_id")) || null;
  const cents = toCents(f.get("amount"));
  const a = await loadApp(appId);
  if (!["eligible", "waitlisted", "awarded"].includes(a.status)) back(path, "err", "Mark the application eligible first.");
  const student = (a.students as any[])[idx];
  if (!student) back(path, "err", "Unknown student.");
  if (!cents || !validAwardAmount(cents)) back(path, "err", `Amount must be between $1 and $${AWARD_CAP_CENTS / 100}.`);
  if (providerId) {
    const { data: p } = await db().from("providers").select("id, approved").eq("id", providerId).maybeSingle();
    if (!p?.approved) back(path, "err", "That provider isn't approved.");
  }
  const { data: existing } = await db().from("awards").select("id, status").eq("application_id", appId).eq("student_index", idx).eq("school_year", a.school_year).maybeSingle();
  if (existing && existing.status !== "cancelled") back(path, "err", "This student already has an award this school year.");
  const row = {
    application_id: appId, student_index: idx, student_first_name: student.first_name, grade: student.grade,
    school: student.school, school_type: student.school_type, provider_id: providerId, school_year: a.school_year,
    amount_cents: cents, status: "proposed", notes: str(f, "notes", 500) || null,
  };
  const { data: saved, error } = existing
    ? await db().from("awards").update({ ...row, approved_by: null, approved_at: null, letter_sent_at: null, letter_signed_at: null }).eq("id", existing.id).select("id").single()
    : await db().from("awards").insert(row).select("id").single();
  if (error || !saved) back(path, "err", error?.message || "Could not save.");
  await audit(staff, "proposed_award", "awards", saved.id, { application_id: appId, student_index: idx, amount_cents: cents, provider_id: providerId });
  back(path, "ok", "Award proposed. The Scholarship Committee approves it on the Awards page.");
}

/* ---------- Awards (Scholarship Committee) ---------- */

export async function approveAwards(f: FormData) {
  const staff = await staffOrThrow();
  const ids = f.getAll("award_id").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  const minutes = str(f, "committee_reference", 200);
  if (!ids.length) back("/admin/awards", "err", "Tick at least one award.");
  if (!minutes) back("/admin/awards", "err", "Enter the Scholarship Committee approval (meeting date or minutes reference).");
  const { data: rows } = await db().from("awards").select("id, application_id, status, provider_id, amount_cents").in("id", ids);
  const bad = (rows || []).filter((r) => r.status !== "proposed");
  if (bad.length) back("/admin/awards", "err", `Awards ${bad.map((b) => b.id).join(", ")} aren't in "proposed".`);
  const noProvider = (rows || []).filter((r) => !r.provider_id);
  if (noProvider.length) back("/admin/awards", "err", `Assign a provider before approving awards ${noProvider.map((b) => b.id).join(", ")}.`);
  // Never promise money the fund doesn't have: the ticked awards must fit in what's available now.
  const asking = (rows || []).reduce((s, r) => s + r.amount_cents, 0);
  const { available } = await fundsForAwards();
  if (asking > available) {
    back("/admin/awards", "err", `These awards total $${(asking / 100).toLocaleString("en-US")} but only $${(Math.max(0, available) / 100).toLocaleString("en-US")} is available. Untick some, or wait for more gifts to clear.`);
  }
  const { error } = await db().from("awards").update({ status: "approved", approved_by: `${staff} (committee: ${minutes})`, approved_at: now() }).in("id", ids);
  if (error) back("/admin/awards", "err", error.message);
  const apps = Array.from(new Set((rows || []).map((r) => r.application_id)));
  await db().from("family_applications").update({ status: "awarded" }).in("id", apps);
  for (const r of rows || []) await audit(staff, "approved_award", "awards", r.id, { committee: minutes });
  back("/admin/awards", "ok", `${ids.length} award${ids.length === 1 ? "" : "s"} approved. Next: send award letters through OpenSign, then notify families.`);
}

export async function awardLetter(f: FormData) {
  const staff = await staffOrThrow();
  const awardId = id(f);
  const step = str(f, "step", 20);
  const { data: a } = await db().from("awards").select("id, status").eq("id", awardId).maybeSingle();
  if (!a) back("/admin/awards", "err", "Award not found.");
  if (step === "sent") {
    if (a.status !== "approved" && a.status !== "active") back("/admin/awards", "err", "Approve the award first.");
    await db().from("awards").update({ letter_sent_at: now() }).eq("id", awardId);
  } else if (step === "signed") {
    if (a.status !== "approved") back("/admin/awards", "err", "Only approved awards can be activated.");
    await db().from("awards").update({ letter_signed_at: now(), status: "active" }).eq("id", awardId);
  } else if (step === "close" || step === "cancel") {
    await db().from("awards").update({ status: step === "close" ? "closed" : "cancelled" }).eq("id", awardId);
  } else back("/admin/awards", "err", "Unknown step.");
  await audit(staff, `award_${step}`, "awards", awardId);
  back("/admin/awards", "ok", step === "signed" ? "Letter signed: award is active and the provider can bill for it." : "Saved.");
}

export async function waitlistRemaining(_f: FormData) {
  const staff = await staffOrThrow();
  const { data: apps } = await db().from("family_applications").select("id").eq("status", "eligible");
  // A proposed award that wasn't funded doesn't count: that family waits on the waitlist (the proposal stays, in case money comes in).
  const { data: withAwards } = await db().from("awards").select("application_id").in("status", ["approved", "active"]);
  const has = new Set((withAwards || []).map((a) => a.application_id));
  const ids = (apps || []).map((a) => a.id).filter((x) => !has.has(x));
  if (!ids.length) back("/admin/awards", "ok", "No eligible applications left without an award.");
  await db().from("family_applications").update({ status: "waitlisted" }).in("id", ids);
  await audit(staff, "waitlisted_remaining", "family_applications", null, { ids });
  back("/admin/awards", "ok", `${ids.length} application${ids.length === 1 ? "" : "s"} moved to the waitlist.`);
}

export async function notifyDecisions(_f: FormData) {
  const staff = await staffOrThrow();
  const { data: apps } = await db().from("family_applications").select("id, parent_name, email, status, school_year").in("status", ["awarded", "waitlisted"]).is("decision_notified_at", null);
  let n = 0;
  for (const a of apps || []) {
    if (a.status === "awarded") {
      const { data: aw } = await db().from("awards").select("student_first_name, amount_cents, providers(name)").eq("application_id", a.id).in("status", ["approved", "active"]);
      if (!aw?.length) continue;
      await queueEmail({
        to: a.email, template: "decision_awarded",
        email: T.decisionAwarded({ name: a.parent_name, schoolYear: a.school_year, reference: appRef(a.id), students: aw.map((x: any) => ({ name: x.student_first_name, amount: x.amount_cents, provider: (Array.isArray(x.providers) ? x.providers[0] : x.providers)?.name ?? null })) }),
        dedupeKey: `decision:${a.id}:awarded`, related: { table: "family_applications", id: a.id },
      });
    } else {
      await queueEmail({ to: a.email, template: "decision_waitlisted", email: T.decisionWaitlisted({ name: a.parent_name, reference: appRef(a.id) }), dedupeKey: `decision:${a.id}:waitlisted`, related: { table: "family_applications", id: a.id } });
    }
    await db().from("family_applications").update({ decision_notified_at: now() }).eq("id", a.id);
    n++;
  }
  deliverSoon();
  await audit(staff, "notified_decisions", "family_applications", null, { count: n });
  back("/admin/awards", "ok", `${n} decision email${n === 1 ? "" : "s"} queued.`);
}

/* ---------- Providers ---------- */

async function issuePortal(providerId: number, staff: string, kind: "approved" | "new_link") {
  const { data: p } = await db().from("providers").select("id, name, contact_name, contact_email").eq("id", providerId).maybeSingle();
  if (!p) throw new Error("Provider not found");
  const { token, hash } = newToken();
  await db().from("providers").update({ portal_token_hash: hash, portal_token_created_at: now() }).eq("id", providerId);
  if (p.contact_email) {
    await queueEmail({
      to: p.contact_email, template: "provider_portal",
      email: T.providerApproved({ name: p.contact_name || "", business: p.name, portal: `${siteUrl()}/provider/${token}` }),
      dedupeKey: `provider-portal:${providerId}:${hash.slice(0, 16)}`, related: { table: "providers", id: providerId },
    });
    deliverSoon();
  }
  await audit(staff, kind === "approved" ? "approved_provider" : "issued_portal_link", "providers", providerId);
  return !!p.contact_email;
}

export async function reviewProviderApplication(f: FormData) {
  const staff = await staffOrThrow();
  const appId = id(f);
  const path = `/admin/providers/applications/${appId}`;
  const decision = str(f, "decision", 20);
  if (decision === "in_review" || decision === "declined" || decision === "new") {
    await db().from("provider_interest").update({ review_status: decision, staff_notes: str(f, "notes") || null, reviewed_by: staff, reviewed_at: now() }).eq("id", appId);
    await audit(staff, `provider_application_${decision}`, "provider_interest", appId);
    back(path, "ok", decision === "declined" ? "Marked declined. Email the applicant personally with the reason." : "Saved.");
  }
  if (decision === "approve") {
    const borough = str(f, "borough", 40);
    const signed = str(f, "agreement_signed_on", 10);
    if (!(BOROUGHS as readonly string[]).includes(borough)) back(path, "err", "Choose the borough where sessions happen.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(signed)) back(path, "err", "Enter the date the provider agreement was signed in OpenSign. Don't approve before it's signed.");
    if (!bool(f, "checks_done")) back(path, "err", "Confirm you checked insurance, background-check policy and references.");
    const { data: providerId, error } = await db().rpc("approve_provider_full", { app_id: appId, p_borough: borough, p_neighborhood: str(f, "neighborhood", 80) || null, p_agreement_signed: signed });
    if (error) back(path, "err", error.message);
    await db().from("provider_interest").update({ reviewed_by: staff, reviewed_at: now() }).eq("id", appId);
    const emailed = await issuePortal(Number(providerId), staff, "approved");
    back(`/admin/providers/${providerId}`, "ok", `Approved and listed in the directory.${emailed ? " Portal link emailed (queued)." : ""}`);
  }
  back(path, "err", "Unknown decision.");
}

export async function updateProvider(f: FormData) {
  const staff = await staffOrThrow();
  const pid = id(f);
  const path = `/admin/providers/${pid}`;
  const email = str(f, "contact_email", 200).toLowerCase();
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) back(path, "err", "Check the contact email.");
  const note = str(f, "payment_setup_note", 300);
  if (/\d{7,}/.test(note.replace(/[\s-]/g, ""))) back(path, "err", "Don't store account or routing numbers here: just a note like \"ACH set up in bank portal 3/2027\".");
  const { error } = await db().from("providers").update({
    approved: bool(f, "approved"), accepting_students: bool(f, "accepting_students"),
    contact_name: str(f, "contact_name", 120) || null, contact_email: email || null,
    payment_setup_note: note || null, staff_notes: str(f, "staff_notes") || null,
  }).eq("id", pid);
  if (error) back(path, "err", error.message);
  await audit(staff, "updated_provider", "providers", pid, { approved: bool(f, "approved"), accepting: bool(f, "accepting_students") });
  back(path, "ok", "Saved.");
}

export async function newPortalLink(f: FormData) {
  const staff = await staffOrThrow();
  const pid = id(f);
  const emailed = await issuePortal(pid, staff, "new_link");
  back(`/admin/providers/${pid}`, emailed ? "ok" : "err", emailed ? "New portal link emailed (queued). The old link stopped working." : "Link changed, but there's no contact email to send it to. Add one and try again.");
}

/* ---------- Invoices ---------- */

async function loadInvoice(invId: number) {
  const { data } = await db().from("invoices").select("*, providers(name, contact_name, contact_email)").eq("id", invId).maybeSingle();
  if (!data) throw new Error("Invoice not found");
  const p = (Array.isArray(data.providers) ? data.providers[0] : data.providers) as { name: string; contact_name: string | null; contact_email: string | null };
  return { inv: data, p };
}

export async function reviewInvoice(f: FormData) {
  const staff = await staffOrThrow();
  const invId = id(f);
  const path = `/admin/invoices/${invId}`;
  const decision = str(f, "decision", 20);
  const { inv, p } = await loadInvoice(invId);
  if (decision === "approve") {
    if (inv.status !== "submitted") back(path, "err", "Only submitted invoices can be approved.");
    if (!bool(f, "checked")) back(path, "err", "Confirm you checked the sessions against the provider's attendance records.");
    const conf = await invoiceFullyConfirmed(invId);
    if (!conf.ok) back(path, "err", conf.disputed ? "A family reported a problem with these sessions. Resolve it or reject the invoice." : `Waiting on ${conf.pending} family confirmation${conf.pending === 1 ? "" : "s"}. Every family must confirm before approval.`);
    await db().from("invoices").update({ status: "approved", reviewed_by: staff, reviewed_at: now() }).eq("id", invId).eq("status", "submitted");
    if (p.contact_email) await queueEmail({ to: p.contact_email, template: "invoice_approved", email: T.invoiceApproved({ name: p.contact_name || "", total: inv.total_cents, id: invId }), dedupeKey: `invoice:${invId}:approved`, related: { table: "invoices", id: invId } });
    await audit(staff, "approved_invoice", "invoices", invId, { total_cents: inv.total_cents });
    deliverSoon();
    back(path, "ok", "Approved. It's now in the payment queue.");
  }
  if (decision === "reject") {
    const reason = str(f, "reason", 500);
    if (!reason) back(path, "err", "Write the reason the provider will see.");
    if (!["submitted", "approved"].includes(inv.status)) back(path, "err", "This invoice can't be rejected now.");
    await db().from("invoices").update({ status: "rejected", rejection_reason: reason, reviewed_by: staff, reviewed_at: now() }).eq("id", invId);
    if (p.contact_email) await queueEmail({ to: p.contact_email, template: "invoice_rejected", email: T.invoiceRejected({ name: p.contact_name || "", id: invId, reason }), dedupeKey: `invoice:${invId}:rejected`, related: { table: "invoices", id: invId } });
    await audit(staff, "rejected_invoice", "invoices", invId, { reason });
    deliverSoon();
    back(path, "ok", "Rejected. The sessions on it can be billed again on a corrected invoice.");
  }
  if (decision === "paid") {
    // Recording only: money is moved by an officer in the bank's own website, never by this site.
    if (inv.status !== "approved") back(path, "err", "Approve the invoice before recording a payment.");
    const ref = str(f, "reference", 120);
    const paidOn = str(f, "paid_on", 10);
    if (!ref) back(path, "err", "Enter the bank confirmation or check number.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(paidOn)) back(path, "err", "Enter the date it was paid.");
    const { count: priorPaid } = await db().from("invoices").select("id", { count: "exact", head: true }).eq("provider_id", inv.provider_id).eq("status", "paid");
    const second = str(f, "second_officer", 80);
    if ((inv.total_cents > 200000 || !priorPaid) && !second) back(path, "err", "Payments over $2,000, and the first payment to any provider, need a second officer's approval. Enter their name.");
    if (second && second.toLowerCase() === staff.toLowerCase()) back(path, "err", "The second officer must be a different person.");
    await db().from("invoices").update({ status: "paid", paid_at: new Date(paidOn + "T12:00:00-05:00").toISOString(), payment_reference: ref, paid_by: [staff, second].filter(Boolean).join(" + ") }).eq("id", invId).eq("status", "approved");
    if (p.contact_email) await queueEmail({ to: p.contact_email, template: "invoice_paid", email: T.invoicePaid({ name: p.contact_name || "", id: invId, total: inv.total_cents, reference: ref }), dedupeKey: `invoice:${invId}:paid`, related: { table: "invoices", id: invId } });
    await audit(staff, "recorded_invoice_payment", "invoices", invId, { reference: ref, paid_on: paidOn, second_officer: second || null });
    deliverSoon();
    back(path, "ok", "Payment recorded.");
  }
  if (decision === "void") {
    if (inv.status === "paid") back(path, "err", "Paid invoices can't be voided here. Record a correction in Finance and add a note.");
    await db().from("invoices").update({ status: "void", reviewed_by: staff, reviewed_at: now() }).eq("id", invId);
    await audit(staff, "voided_invoice", "invoices", invId);
    back(path, "ok", "Voided.");
  }
  back(path, "err", "Unknown decision.");
}

/* ---------- Finance ---------- */

export async function addExpense(f: FormData) {
  const staff = await staffOrThrow();
  const cents = toCents(f.get("amount"));
  const spent = str(f, "spent_on", 10);
  const category = str(f, "category", 30);
  const vendor = str(f, "vendor", 120);
  if (!cents || !/^\d{4}-\d{2}-\d{2}$/.test(spent) || !vendor) back("/admin/finance", "err", "Enter the date, vendor and amount.");
  if (!["fees", "software", "payment_processing", "insurance", "compensation", "filing", "other"].includes(category)) back("/admin/finance", "err", "Choose a category.");
  const { data, error } = await db().from("expenses").insert({ spent_on: spent, category, vendor, description: str(f, "description", 300) || null, amount_cents: cents, created_by: staff }).select("id").single();
  if (error || !data) back("/admin/finance", "err", error?.message || "Could not save.");
  await audit(staff, "added_expense", "expenses", data.id, { amount_cents: cents, category });
  back("/admin/finance", "ok", "Expense recorded.");
}

/* ---------- Donors ---------- */

export async function generateAcknowledgments(f: FormData) {
  const staff = await staffOrThrow();
  const year = Number(f.get("tax_year"));
  if (!(year >= 2027 && year <= 2100)) back("/admin/donors", "err", "Choose a tax year.");
  const { data: gifts, error } = await db().from("donations").select("donor_id, amount_cents, paid_at, donors(first_name, last_name, email, donor_number)").eq("status", "paid").eq("intends_credit", true).eq("tax_year", year);
  if (error) back("/admin/donors", "err", error.message);
  const byDonor = new Map<number, { donor: any; gifts: { date: string; amountCents: number }[]; total: number }>();
  for (const g of gifts || []) {
    const donor = Array.isArray(g.donors) ? g.donors[0] : g.donors;
    const e = byDonor.get(g.donor_id) ?? { donor, gifts: [], total: 0 };
    e.gifts.push({ date: dateShort(g.paid_at), amountCents: g.amount_cents });
    e.total += g.amount_cents;
    byDonor.set(g.donor_id, e);
  }
  let queued = 0, missing = 0;
  for (const [donorId, e] of byDonor) {
    if (!e.donor?.donor_number) { missing++; continue; }
    const outId = await queueEmail({
      to: e.donor.email, template: "year_end_acknowledgment",
      email: T.yearEndAcknowledgment({ name: e.donor.first_name, taxYear: year, totalCents: e.total, donorNumber: e.donor.donor_number, ein: org.ein, gifts: e.gifts }),
      dedupeKey: `ack:${donorId}:${year}`, related: { table: "donors", id: donorId },
    });
    await db().from("acknowledgments").upsert({ donor_id: donorId, tax_year: year, total_cents: e.total, donor_number: e.donor.donor_number, generated_by: staff, email_outbox_id: outId }, { onConflict: "donor_id,tax_year", ignoreDuplicates: true });
    queued++;
  }
  deliverSoon();
  await audit(staff, "generated_acknowledgments", "acknowledgments", null, { year, queued, missing });
  back("/admin/donors", missing ? "err" : "ok", `${queued} acknowledgment${queued === 1 ? "" : "s"} queued for ${year}.${missing ? ` ${missing} donor${missing === 1 ? " has" : "s have"} no donor number yet: set up the IRS format in lib/donorNumber.ts first.` : ""}`);
}

export async function requeueReceipt(f: FormData) {
  const staff = await staffOrThrow();
  const donationId = id(f);
  const { queueReceipt } = await import("@/lib/notify");
  await queueReceipt(donationId);
  await audit(staff, "requeued_receipt", "donations", donationId);
  back("/admin/donors", "ok", "Receipt queued (if one wasn't already).");
}

export async function queueLaunchAnnouncement(f: FormData) {
  const staff = await staffOrThrow();
  if (!donationsOpen()) back("/admin/donors", "err", "Donations aren't open yet. This unlocks only after New York lists the fund, CHAR410 is filed, and DONATIONS_OPEN is turned on.");
  const gate = await familyReadiness();
  if (!gate.ready) back("/admin/donors", "err", `Not enough confirmed families yet: ${gate.students} of ${gate.minStudents} eligible students, at ${gate.schools} school${gate.schools === 1 ? "" : "s"} (need ${MIN_SCHOOLS}+). Donations stay closed until then.`);
  if (str(f, "confirm", 40) !== "EMAIL THE WAITLIST") back("/admin/donors", "err", "Type EMAIL THE WAITLIST to confirm.");
  const year = new Date().getFullYear();
  const { data: rows } = await db().from("waitlist").select("email").is("unsubscribed_at", null).is("launch_notified_at", null);
  let n = 0;
  for (const r of rows || []) {
    const outId = await queueEmail({ to: r.email, template: "launch_announcement", email: T.launchAnnouncement({ unsubscribe: unsubscribeUrl(r.email), year }), dedupeKey: `launch:${year}:${r.email}` });
    if (outId) { await db().from("waitlist").update({ launch_notified_at: now() }).eq("email", r.email); n++; }
  }
  deliverSoon();
  await audit(staff, "queued_launch_announcement", "waitlist", null, { count: n });
  back("/admin/donors", "ok", `${n} launch email${n === 1 ? "" : "s"} queued.`);
}

/* ---------- Email outbox ---------- */

export async function sendQueuedNow(_f: FormData) {
  const staff = await staffOrThrow();
  const r = await sendQueued(25);
  await audit(staff, "sent_queued_email", "email_outbox", null, r);
  if (r.skipped) back("/admin/email", "err", `Nothing sent: ${r.skipped}`);
  back("/admin/email", "ok", `${r.sent} sent, ${r.failed} failed.`);
}

export async function outboxAction(f: FormData) {
  const staff = await staffOrThrow();
  const mid = id(f);
  const act = str(f, "act", 10);
  if (act === "cancel") await db().from("email_outbox").update({ status: "cancelled" }).eq("id", mid).in("status", ["queued", "failed"]);
  else if (act === "retry") await db().from("email_outbox").update({ status: "queued", attempts: 0, last_error: null }).eq("id", mid).in("status", ["failed", "cancelled"]);
  else back("/admin/email", "err", "Unknown action.");
  await audit(staff, `email_${act}`, "email_outbox", mid);
  back("/admin/email", "ok", act === "cancel" ? "Cancelled." : "Queued again.");
}

// Staff record a family's written confirmation (for example an email reply) when the family didn't use the link.
export async function recordSessionConfirmation(f: FormData) {
  const staff = await staffOrThrow();
  const invId = id(f);
  const awardId = id(f, "award_id");
  const path = `/admin/invoices/${invId}`;
  const decision = str(f, "decision", 20);
  const note = str(f, "staff_note", 500);
  if (decision !== "confirmed" && decision !== "disputed") back(path, "err", "Unknown decision.");
  if (!note) back(path, "err", "Say where the family's written answer is (for example: email from the parent on 3/4).");
  const { inv } = await loadInvoice(invId);
  if (inv.status !== "submitted") back(path, "err", "This invoice is no longer waiting for review.");
  const { data: existing } = await db().from("session_confirmations").select("id").eq("invoice_id", invId).eq("award_id", awardId).maybeSingle();
  if (existing) {
    await db().from("session_confirmations").update({ status: decision, method: "staff_recorded", staff_note: note, recorded_by: staff, responded_at: now() }).eq("id", existing.id);
  } else {
    await db().from("session_confirmations").insert({ invoice_id: invId, award_id: awardId, token_hash: newToken().hash, status: decision, method: "staff_recorded", staff_note: note, recorded_by: staff, responded_at: now() });
  }
  await audit(staff, "recorded_session_confirmation", "invoices", invId, { award_id: awardId, decision, note });
  back(path, "ok", "Recorded.");
}
