// Every email the site sends. Plain, short, and the same layout for all.
// Each template returns subject, html and text. Values are escaped here, so callers pass raw strings.

import { nyDisclosure, org, siteUrl } from "../config";

export type Email = { subject: string; html: string; text: string };

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

type Block = { p: string } | { list: string[] } | { button: { href: string; label: string } } | { small: string } | { rows: [string, string][] };

function render(subject: string, greeting: string, blocks: Block[], footer?: string): Email {
  const html: string[] = [];
  const text: string[] = [greeting, ""];
  for (const b of blocks) {
    if ("p" in b) { html.push(`<p style="margin:0 0 16px">${esc(b.p)}</p>`); text.push(b.p, ""); }
    if ("small" in b) { html.push(`<p style="margin:0 0 16px;font-size:13px;color:#5b6b7f">${esc(b.small)}</p>`); text.push(b.small, ""); }
    if ("list" in b) {
      html.push(`<ul style="margin:0 0 16px;padding-left:20px">${b.list.map((i) => `<li style="margin:0 0 6px">${esc(i)}</li>`).join("")}</ul>`);
      text.push(...b.list.map((i) => `- ${i}`), "");
    }
    if ("rows" in b) {
      html.push(`<table style="border-collapse:collapse;margin:0 0 16px">${b.rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#5b6b7f">${esc(k)}</td><td style="padding:4px 0;font-weight:600">${esc(v)}</td></tr>`).join("")}</table>`);
      text.push(...b.rows.map(([k, v]) => `${k}: ${v}`), "");
    }
    if ("button" in b) {
      html.push(`<p style="margin:8px 0 24px"><a href="${esc(b.button.href)}" style="background:#38B6FF;color:#0B2545;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px;display:inline-block">${esc(b.button.label)}</a></p>`);
      text.push(`${b.button.label}: ${b.button.href}`, "");
    }
  }
  const foot = footer ?? `${org.legalName} · ${org.email} · ${siteUrl().replace(/^https?:\/\//, "")}`;
  text.push("", foot);
  return {
    subject,
    text: text.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n",
    html: `<!doctype html><html><body style="margin:0;background:#f5f8fb;padding:24px 12px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0B2545;font-size:16px;line-height:1.5">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #dde6ef;border-radius:16px;padding:28px">
<p style="margin:0 0 20px;font-weight:800;font-size:18px">${esc(org.name)}</p>
<p style="margin:0 0 16px">${esc(greeting)}</p>
${html.join("\n")}
<p style="margin:24px 0 0;font-size:12px;color:#7a8a9c;border-top:1px solid #eef2f6;padding-top:16px">${esc(foot)}</p>
</div></body></html>`,
  };
}

const hi = (name?: string | null) => (name ? `Hi ${name.split(" ")[0]},` : "Hi,");
const signoff: Block = { p: `— The ${org.name} team` };

/* ---------- Families ---------- */

export const familyInterestConfirm = (x: { name: string }) =>
  render("We got your interest form", hi(x.name), [
    { p: "Thanks for signing up. You're on our family list for tutoring scholarships for the 2027–28 school year." },
    { p: "Here's what happens next:" },
    { list: [
      "Applications open in spring 2027. We'll email you the day they do.",
      `Scholarships are worth up to ${money(170000)} per child and pay an approved tutoring provider directly.`,
      "When you apply, we'll ask for proof of household income. Don't send any documents by email.",
    ] },
    { p: "Questions? Just reply to this email." },
    signoff,
  ]);

export const familyApplicationConfirm = (x: { name: string; students: string[]; reference: string }) =>
  render(`Application received (${x.reference})`, hi(x.name), [
    { p: `We received your scholarship application for ${x.students.join(", ")}.` },
    { rows: [["Reference", x.reference]] },
    { p: "Next, we'll email you a private link to upload proof of household income (for example, last year's tax return or recent pay stubs). We never ask for documents by email." },
    { p: "Scholarships are awarded in a set priority order, not first come, first served, so there's no need to resubmit." },
    signoff,
  ]);

export const verificationRequest = (x: { name: string; link: string; days: number; reference: string }) =>
  render("Upload your income documents", hi(x.name), [
    { p: `To finish your application (${x.reference}), please upload proof of your household's income using your private link.` },
    { button: { href: x.link, label: "Upload documents" } },
    { p: "Any one of these works:" },
    { list: [
      "Your most recent federal tax return (Form 1040), or",
      "Your last two pay stubs for each working adult, or",
      "A benefits letter (SNAP, Medicaid, SSI, or public assistance) dated in the last 12 months.",
    ] },
    { small: `The link works for ${x.days} days and only for your application. Files are stored privately and seen only by our scholarship staff. PDF, JPG, PNG or HEIC, up to 10 MB each.` },
    signoff,
  ]);

export const verificationReceived = (x: { name: string; count: number; reference: string }) =>
  render("We received your documents", hi(x.name), [
    { p: `We received ${x.count} document${x.count === 1 ? "" : "s"} for application ${x.reference}. A staff member will review them and email you if anything else is needed.` },
    signoff,
  ]);

export const decisionAwarded = (x: { name: string; students: { name: string; amount: number; provider: string | null }[]; schoolYear: string; reference: string }) =>
  render("Your child's tutoring scholarship was approved", hi(x.name), [
    { p: `Good news: your application (${x.reference}) was approved for the ${x.schoolYear} school year.` },
    { rows: x.students.map((s) => [s.name, `${money(s.amount)}${s.provider ? ` with ${s.provider}` : ""}`] as [string, string]) },
    { p: "You'll get a separate email to e-sign your award letter. After you sign, your tutoring provider will contact you to schedule sessions. We pay the provider directly; you never pay out of pocket for covered sessions." },
    signoff,
  ]);

export const decisionWaitlisted = (x: { name: string; reference: string }) =>
  render("Your application is on our waitlist", hi(x.name), [
    { p: `Your application (${x.reference}) is eligible, but this year's scholarship funds are fully committed right now. You're on our waitlist in priority order, and we'll email you right away if a scholarship opens up.` },
    { p: "You don't need to do anything to keep your place." },
    signoff,
  ]);

export const decisionIneligible = (x: { name: string; reason: string; reference: string; days: number }) =>
  render("About your scholarship application", hi(x.name), [
    { p: `We reviewed your application (${x.reference}) and weren't able to approve it this year.` },
    { p: `Reason: ${x.reason}` },
    { p: `If you think we got something wrong, reply to this email within ${x.days} days and a different staff member will review it again.` },
    signoff,
  ]);

/* ---------- Providers ---------- */

export const providerApplicationConfirm = (x: { name: string; business: string }) =>
  render("We got your provider application", hi(x.name), [
    { p: `Thanks for applying to be an approved tutoring provider. We received the application for ${x.business}.` },
    { p: "Next, we'll review it, check your background-check and insurance details, and send the provider agreement to e-sign. Approved providers appear in our directory for families." },
    signoff,
  ]);

export const providerApproved = (x: { name: string; business: string; portal: string }) =>
  render("You're an approved provider", hi(x.name), [
    { p: `${x.business} is now an approved tutoring provider and appears in our directory for families.` },
    { p: "Each month, bill for completed sessions through your private provider portal. Bookmark this link and don't share it:" },
    { button: { href: x.portal, label: "Open provider portal" } },
    { small: "We pay invoices for scholarship students only, at the approved rate, up to each student's remaining balance." },
    signoff,
  ]);

export const invoiceReceived = (x: { name: string; month: string; total: number; id: number }) =>
  render(`Invoice #${x.id} received`, hi(x.name), [
    { p: `We received your invoice #${x.id} for ${x.month}, totaling ${money(x.total)}. We'll review it and email you when it's approved.` },
    { p: "We also ask each student's parent or guardian to confirm the sessions took place. We approve the invoice once every family has confirmed." },
    signoff,
  ]);

export const invoiceApproved = (x: { name: string; total: number; id: number }) =>
  render(`Invoice #${x.id} approved`, hi(x.name), [
    { p: `Invoice #${x.id} (${money(x.total)}) was approved and is queued for payment. We'll email you again when it's paid.` },
    signoff,
  ]);

export const invoiceRejected = (x: { name: string; id: number; reason: string }) =>
  render(`Invoice #${x.id} needs changes`, hi(x.name), [
    { p: `We couldn't approve invoice #${x.id}.` },
    { p: `Reason: ${x.reason}` },
    { p: "Please submit a corrected invoice through your provider portal. Reply to this email with any questions." },
    signoff,
  ]);

export const invoicePaid = (x: { name: string; id: number; total: number; reference: string }) =>
  render(`Invoice #${x.id} paid`, hi(x.name), [
    { p: `We paid invoice #${x.id} (${money(x.total)}).` },
    { rows: [["Payment reference", x.reference]] },
    signoff,
  ]);

export const sessionConfirmRequest = (x: { name: string; student: string; provider: string; month: string; sessions: { date: string; hours: number }[]; link: string }) =>
  render(`Please confirm ${x.student}'s tutoring sessions`, hi(x.name), [
    { p: `${x.provider} billed us for these tutoring sessions with ${x.student} in ${x.month}. Before we pay them, please tell us whether they took place.` },
    { rows: x.sessions.map((s) => [s.date, `${s.hours} hour${s.hours === 1 ? "" : "s"}`] as [string, string]) },
    { button: { href: x.link, label: "Confirm or report a problem" } },
    { small: "This takes less than a minute. If anything is wrong, choose \"Something is wrong\" and tell us what. Your scholarship is not affected by your answer." },
    signoff,
  ]);

/* ---------- Donors ---------- */

export const waitlistConfirm = (x: { unsubscribe: string }) =>
  render("You're on the list", "Hi,", [
    { p: "Thanks for your interest. We'll email you once, on the day donations open, so you can turn part of your federal tax bill into tutoring for NYC kids." },
    { small: `Don't want that email? Unsubscribe: ${x.unsubscribe}` },
    signoff,
  ]);

export const launchAnnouncement = (x: { unsubscribe: string; year: number }) =>
  render("Donations are open", "Hi,", [
    { p: `You asked us to let you know: ${org.name} is now accepting gifts that qualify for the federal scholarship tax credit for ${x.year}.` },
    { p: `Give up to ${money(170000)} and you may claim it back dollar for dollar on your federal return, if you owe at least that much in federal income tax. Your gift funds tutoring scholarships for NYC students.` },
    { button: { href: `${siteUrl()}/donate`, label: "Give now" } },
    { small: "This is the one email you signed up for. You won't hear from us again unless you give." },
    { small: nyDisclosure },
    { small: `Unsubscribe: ${x.unsubscribe}` },
  ]);

export const donationReceipt = (x: { name: string; amountCents: number; date: string; taxYear: number; intendsCredit: boolean; ein: string; donorNumber: string | null }) =>
  render("Thank you — your gift receipt", hi(x.name), [
    { p: `Thank you for your gift to ${org.legalName}.` },
    { rows: [
      ["Amount", money(x.amountCents)],
      ["Date received", x.date],
      ["Tax year", String(x.taxYear)],
      ["Organization EIN", x.ein],
      ...(x.donorNumber ? ([["Donor number", x.donorNumber]] as [string, string][]) : []),
    ] },
    { p: "No goods or services were provided in exchange for this contribution. Your gift goes to our shared scholarship fund and was not designated for any particular student or provider." },
    ...(x.intendsCredit ? [{ p: "In January we'll email your official year-end acknowledgment with your donor number, which you'll need to claim the federal scholarship tax credit." } as Block] : []),
    { small: "Keep this email for your records. We are not tax advisers; ask yours how the credit applies to you." },
    { small: nyDisclosure },
  ]);

export const yearEndAcknowledgment = (x: { name: string; taxYear: number; totalCents: number; donorNumber: string; ein: string; gifts: { date: string; amountCents: number }[] }) =>
  render(`Your ${x.taxYear} contribution acknowledgment`, hi(x.name), [
    { p: `This is your written acknowledgment of qualified cash contributions to ${org.legalName}, a scholarship granting organization, for tax year ${x.taxYear}.` },
    { rows: [
      ["Donor number", x.donorNumber],
      ["Total contributions", money(x.totalCents)],
      ["Organization EIN", x.ein],
      ...x.gifts.map((g) => [`Gift on ${g.date}`, money(g.amountCents)] as [string, string]),
    ] },
    { p: "No goods or services were provided in exchange for these contributions. None were designated for a particular student." },
    { p: "Keep this email with your tax records. You'll need the donor number above to claim the federal scholarship tax credit." },
    { small: nyDisclosure },
  ]);

/* ---------- Staff ---------- */

export const staffAlert = (x: { title: string; lines: [string, string][]; link: string }) =>
  render(`[NLF] ${x.title}`, "Heads up,", [
    { p: x.title },
    { rows: x.lines },
    { button: { href: x.link, label: "Open in dashboard" } },
    { small: "Sent automatically by the website. Personal details stay in the dashboard; this email has only what's needed to triage." },
  ], `${org.name} staff alert`);
