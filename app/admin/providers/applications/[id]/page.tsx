import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin";
import { AdminShell, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime } from "@/lib/format";
import { BOROUGHS, RATE_CAPS } from "@/lib/programs";
import { reviewProviderApplication } from "../../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Provider application", robots: { index: false, follow: false } };

export default async function ProviderApplication({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const appId = Number((await params).id);
  const staff = await requireStaff(`/admin/providers/applications/${appId}`);
  const flash = await readFlash(searchParams);
  const { data: a } = await supabaseAdmin().from("provider_interest").select("*").eq("id", appId).maybeSingle();
  if (!a) notFound();
  const { data: listed } = await supabaseAdmin().from("providers").select("id").eq("application_id", appId).maybeSingle();
  const overCap = (a.rate_private_one_on_one ?? 0) > RATE_CAPS.oneOnOne || (a.rate_private_group ?? 0) > RATE_CAPS.groupPerStudent;

  return (
    <AdminShell staff={staff} active="/admin/providers" title={a.business_name} flash={flash}>
      <p style={{ marginTop: -8 }}><Pill tone={toneFor(a.review_status)}>{label(a.review_status)}</Pill> <span className="small muted">Received {dateTime(a.created_at)}</span> · <Link href="/admin/providers" className="small">All providers</Link>{listed && <> · <Link href={`/admin/providers/${listed.id}`} className="small">Directory listing</Link></>}</p>
      <div className="grid-2">
        <div className="card">
          <h3>Application</h3>
          <dl className="kv">
            <dt>Contact</dt><dd>{a.contact_name} · <a href={`mailto:${a.email}`}>{a.email}</a>{a.phone ? ` · ${a.phone}` : ""}</dd>
            <dt>Website</dt><dd>{a.website ? <a href={a.website.startsWith("http") ? a.website : `https://${a.website}`} target="_blank" rel="noreferrer">{a.website}</a> : "–"}</dd>
            <dt>Session address</dt><dd>{a.address}</dd>
            <dt>Boroughs</dt><dd>{a.boroughs?.join(", ")}</dd>
            <dt>Subjects</dt><dd>{a.subjects?.join(", ") || "–"}</dd>
            <dt>Grades</dt><dd>{a.grades?.join(", ") || "–"}</dd>
            <dt>Formats</dt><dd>{a.formats?.join(", ") || "–"}</dd>
            <dt>Languages</dt><dd>{a.languages || "–"}</dd>
            <dt>Tutors</dt><dd>{a.tutor_count ?? "–"}</dd>
            <dt>Rates</dt><dd>${a.rate_private_one_on_one ?? "–"}/hr one-on-one · ${a.rate_private_group ?? "–"}/student-hr group {overCap && <Pill tone="yellow">above cap: fund pays the cap</Pill>}</dd>
            <dt>Services</dt><dd>{a.services || "–"}</dd>
          </dl>
        </div>
        <div className="card">
          <h3>Qualifications and attestations</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{a.tutor_qualifications}</p>
          <ul className="small">
            <li>Background checks for all tutors: {a.attests_screening ? "attested" : "no"}</li>
            <li>Liability insurance: {a.has_insurance ? "attested" : "no"}</li>
            <li>Sessions outside the family&apos;s home: {a.sessions_outside_home ? "attested" : "no"}</li>
            <li>Accepts program terms: {a.accepts_terms ? "yes" : "no"}</li>
          </ul>
          <p className="small muted">Attestations aren&apos;t proof. Before approving, get the insurance certificate and background-check policy (file them in Drive, 04 Tutoring providers) and call one reference.</p>
        </div>
      </div>

      {a.review_status !== "approved" && (
        <>
          <h2>Approve</h2>
          <form action={reviewProviderApplication} className="card stack">
            <input type="hidden" name="id" value={appId} /><input type="hidden" name="decision" value="approve" />
            <div className="mini-form">
              <label>Borough listed<select name="borough" defaultValue={a.boroughs?.[0] ?? ""} required><option value="">Choose</option>{BOROUGHS.map((b) => <option key={b}>{b}</option>)}</select></label>
              <label>Neighborhood<input name="neighborhood" placeholder="e.g. Fordham" /></label>
              <label>Agreement signed in OpenSign on<input type="date" name="agreement_signed_on" required /></label>
            </div>
            <label className="check small"><input type="checkbox" name="checks_done" /> I have the insurance certificate and background-check policy on file and called a reference.</label>
            <div><button className="btn small-btn">Approve and list in directory</button></div>
          </form>
        </>
      )}

      <h2>Other decisions</h2>
      <form action={reviewProviderApplication} className="card stack">
        <input type="hidden" name="id" value={appId} />
        <label className="mini-form" style={{ display: "grid" }}>Staff notes<textarea name="notes" rows={2} defaultValue={a.staff_notes ?? ""} /></label>
        <div className="btn-row" style={{ marginTop: 0 }}>
          <button name="decision" value="in_review" className="btn secondary small-btn">Mark in review</button>
          {a.review_status !== "approved" && <button name="decision" value="declined" className="btn danger small-btn">Decline</button>}
          {a.review_status === "declined" && <button name="decision" value="new" className="btn secondary small-btn">Reopen</button>}
        </div>
        {a.reviewed_by && <p className="small muted" style={{ margin: 0 }}>Last reviewed by {a.reviewed_by}, {dateTime(a.reviewed_at)}</p>}
      </form>
    </AdminShell>
  );
}
