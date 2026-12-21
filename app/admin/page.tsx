import Link from "next/link";
import { requireStaff } from "@/lib/admin";
import { AdminShell, readFlash } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { orgStatus, familyApplicationsOpen } from "@/lib/config";
import { donationGate, MIN_SCHOOLS } from "@/lib/gate";
import { sendingStatus } from "@/lib/email/outbox";
import { dollars } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Staff dashboard", robots: { index: false, follow: false } };

async function count(table: string, filter?: (q: any) => any) {
  let q = supabaseAdmin().from(table).select("*", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count, error } = await q;
  return error ? null : count ?? 0;
}

export default async function Overview({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin");
  const flash = await readFlash(searchParams);
  const gate = await donationGate();
  const [newFamilies, newApps, docsIn, eligible, proposed, lettersPending, newProviders, invoicesIn, toPay, queued, failed, waitlist, donors] = await Promise.all([
    count("family_interest", (q) => q.eq("status", "new")),
    count("family_applications", (q) => q.eq("status", "submitted")),
    count("family_applications", (q) => q.eq("status", "documents_received")),
    count("family_applications", (q) => q.eq("status", "eligible")),
    count("awards", (q) => q.eq("status", "proposed")),
    count("awards", (q) => q.eq("status", "approved")),
    count("provider_interest", (q) => q.in("review_status", ["new", "in_review"])),
    count("invoices", (q) => q.eq("status", "submitted")),
    count("invoices", (q) => q.eq("status", "approved")),
    count("email_outbox", (q) => q.eq("status", "queued")),
    count("email_outbox", (q) => q.eq("status", "failed")),
    count("waitlist", (q) => q.is("unsubscribed_at", null)),
    count("donors"),
  ]);
  const { data: money } = await supabaseAdmin().from("ninety_percent_by_year").select("*").order("year", { ascending: false }).limit(1);
  const y = money?.[0];
  const sending = sendingStatus();

  const tiles: { n: number | null; label: string; href: string; act?: boolean }[] = [
    { n: newApps, label: "Applications to send upload links", href: "/admin/applications?status=submitted", act: true },
    { n: docsIn, label: "Applications with documents to check", href: "/admin/applications?status=documents_received", act: true },
    { n: eligible, label: "Eligible, waiting on an award", href: "/admin/awards" },
    { n: proposed, label: "Awards for committee approval", href: "/admin/awards", act: true },
    { n: lettersPending, label: "Award letters to get signed", href: "/admin/awards", act: true },
    { n: newProviders, label: "Provider applications to review", href: "/admin/providers", act: true },
    { n: invoicesIn, label: "Invoices to review", href: "/admin/invoices", act: true },
    { n: toPay, label: "Approved invoices to pay", href: "/admin/invoices?status=approved", act: true },
    { n: newFamilies, label: "New family interest forms", href: "/admin/families" },
    { n: waitlist, label: "Donor waitlist", href: "/admin/donors" },
    { n: donors, label: "Donors", href: "/admin/donors" },
    { n: queued, label: "Emails waiting to send", href: "/admin/email" },
    { n: failed, label: "Emails that failed", href: "/admin/email?status=failed", act: true },
  ];

  return (
    <AdminShell staff={staff} active="/admin" title="Overview" flash={flash}>
      <div className="kpis">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className={`kpi ${t.act && (t.n ?? 0) > 0 ? "attention" : ""}`}>
            <strong>{t.n ?? "?"}</strong><span>{t.label}</span>
          </Link>
        ))}
      </div>
      {tiles.some((t) => t.n === null) && <p className="notice">Some counts couldn&apos;t load. Run supabase/004 and 005 in the Supabase SQL editor if you haven&apos;t.</p>}

      <div className="grid-2">
        <div className="card">
          <h3>Switches</h3>
          <dl className="kv">
            <dt>Organization status</dt><dd>{orgStatus()}</dd>
            <dt>Donations</dt><dd>{gate.accepting ? "Open" : !gate.switchOn ? "Closed (waitlist only)" : "Closed until enough families are confirmed"}</dd>
            <dt>Donation gate</dt><dd>{gate.students} of {gate.minStudents} eligible students · {gate.schools} school{gate.schools === 1 ? "" : "s"} (need {MIN_SCHOOLS}+){gate.ready ? " · met" : ""}{gate.error ? " · couldn't load" : ""}</dd>
            <dt>Family applications</dt><dd>{familyApplicationsOpen() ? "Open" : "Closed (interest list only)"}</dd>
            <dt>Email</dt><dd>{sending.enabled ? "Sending" : "Safe mode (queued only)"}</dd>
          </dl>
          <p className="small muted" style={{ marginBottom: 0 }}>These are set in Vercel environment variables; see the runbook in the README.</p>
        </div>
        <div className="card">
          <h3>Money {y ? `(${y.year})` : ""}</h3>
          {y ? (
            <dl className="kv">
              <dt>Contributions</dt><dd>{dollars(y.contributions_cents)}</dd>
              <dt>Scholarships paid</dt><dd>{dollars(y.scholarships_cents)}</dd>
              <dt>Expenses</dt><dd>{dollars(y.expenses_cents)}</dd>
            </dl>
          ) : <p className="muted">No money in or out yet.</p>}
          <p className="small" style={{ marginBottom: 0 }}><Link href="/admin/finance">90 percent test →</Link></p>
        </div>
      </div>
    </AdminShell>
  );
}
