import Link from "next/link";
import { onlineTutoringAllowed, org } from "@/lib/config";
import { RATE_CAPS } from "@/lib/programs";

export const metadata = {
  title: "For tutors and programs",
  description: "NYC tutoring companies, nonprofits and after-school programs: get paid directly for students with Neighborhood Learning Fund scholarships.",
  alternates: { canonical: "/providers" },
};

export default function Providers() {
  const online = onlineTutoringAllowed();
  return (
    <>
      <section className="section">
        <div className="wrap grid-2" style={{ alignItems: "start", gap: 56 }}>
          <div>
            <div className="eyebrow">For tutors and programs</div>
            <h1 className="page-title">Get paid directly to tutor New York City students.</h1>
            <p className="lede">
              We award scholarships of up to ${org.awardCap.toLocaleString()} per student per year, and families choose
              from our approved providers. You bill us at your normal rate, and we pay by direct deposit within 15 days.
            </p>
            <div className="btn-row">
              <Link href="/providers/apply" className="btn">Apply to become a provider</Link>
              <Link href="/tutors" className="btn secondary">See approved providers</Link>
            </div>
            <p className="small muted" style={{ marginTop: 16 }}>No fee to join. The application takes about 10 minutes.</p>
          </div>
          <div className="card">
            <h3>How it works</h3>
            <ol className="muted">
              <li>Apply here. We review within two weeks.</li>
              <li>Sign our provider agreement and send a W-9, insurance certificate and tutor roster.</li>
              <li>You&apos;re listed on our provider directory, where families choose.</li>
              <li>We send you an authorization for each student: hours, rate and dollar cap.</li>
              <li>You tutor, then invoice us monthly with attendance. We pay by ACH within 15 days.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <h2>What we ask of providers</h2>
          <div className="grid-3" style={{ marginTop: 24 }}>
            <div className="card">
              <h3>Qualified tutors</h3>
              <p className="muted small">
                Federal rules say each tutor must be a licensed teacher, a current or former teacher at an accredited
                school, or a subject-matter expert, and not related to the student. Every tutor passes a criminal
                background check and sex-offender registry check.
              </p>
            </div>
            <div className="card">
              <h3>{online ? "In person or live online" : "Outside the home"}</h3>
              <p className="muted small">
                {online
                  ? "Sessions happen at your center, a school, a library or another community space in the five boroughs, or by live video with a parent or guardian able to see each session. "
                  : "Sessions happen at your center, a school, a library or another community space in the five boroughs. "}
                You carry general liability insurance of at least $1 million per occurrence.
              </p>
            </div>
            <div className="card">
              <h3>Fair rates, clean billing</h3>
              <p className="muted small">
                We pay your private-pay rate, up to ${RATE_CAPS.oneOnOne}/hour one-on-one and $
                {RATE_CAPS.groupPerStudent} per student per hour in groups. You don&apos;t bill families for covered
                hours, and you never give anything to donors.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
