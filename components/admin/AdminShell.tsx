import Link from "next/link";
import { sendingStatus } from "@/lib/email/outbox";

const NAV: [string, string][] = [
  ["/admin", "Overview"],
  ["/admin/families", "Families"],
  ["/admin/applications", "Applications"],
  ["/admin/awards", "Awards"],
  ["/admin/providers", "Providers"],
  ["/admin/invoices", "Invoices"],
  ["/admin/donors", "Donors"],
  ["/admin/finance", "Finance"],
  ["/admin/email", "Email"],
  ["/admin/audit", "Audit log"],
];

export function AdminShell({ staff, active, title, flash, children }: {
  staff: string; active: string; title: string; flash?: { ok?: string; err?: string }; children: React.ReactNode;
}) {
  const sending = sendingStatus();
  return (
    <section className="section admin">
      <div className="wrap">
        <div className="admin-top">
          <nav className="admin-nav" aria-label="Staff">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <form method="post" action="/api/admin/logout" className="admin-who">
            <span className="small muted">Signed in as <strong>{staff}</strong></span>
            <button className="link-btn small">Sign out</button>
          </form>
        </div>
        {!sending.enabled && (
          <p className="admin-banner">Email is in safe mode: messages are saved to the outbox but not sent. {sending.reason}</p>
        )}
        <h1 className="page-title admin-title">{title}</h1>
        {flash?.ok && <p className="success admin-flash" role="status">{flash.ok}</p>}
        {flash?.err && <p className="notice admin-flash" role="alert">{flash.err}</p>}
        {children}
      </div>
    </section>
  );
}

export function Pill({ children, tone = "gray" }: { children: React.ReactNode; tone?: "gray" | "green" | "yellow" | "red" | "blue" }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

export const toneFor = (status: string): "gray" | "green" | "yellow" | "red" | "blue" =>
  ({
    new: "blue", submitted: "blue", queued: "blue", proposed: "blue", in_review: "yellow",
    verification_requested: "yellow", documents_received: "yellow", verifying: "yellow", sending: "yellow", contacted: "yellow",
    eligible: "green", approved: "green", awarded: "green", active: "green", sent: "green", paid: "green", applied: "green",
    waitlisted: "yellow", ineligible: "red", declined: "red", rejected: "red", failed: "red", cancelled: "gray",
    withdrawn: "gray", archived: "gray", closed: "gray", void: "gray", pending: "yellow", refunded: "gray",
  } as Record<string, "gray" | "green" | "yellow" | "red" | "blue">)[status] ?? "gray";

export const label = (s: string) => s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="muted admin-empty">{children}</p>;
}

// Reads ?ok= and ?err= set by server actions after they finish.
export async function readFlash(sp: Promise<Record<string, string | string[] | undefined>>) {
  const p = await sp;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return { ok: one(p.ok), err: one(p.err), params: p };
}
