import Link from "next/link";
import { FamilyForm } from "@/components/Forms";
import { NYC_RULE_POINTS, NycDefinition } from "@/components/NycResidency";
import { familyApplicationsOpen, org } from "@/lib/config";

export const metadata = {
  title: "For families",
  description: "Free tutoring scholarships of up to $1,700 a year for NYC K–12 students, public school students first. Join the 2027–28 list. Applying is free.",
  alternates: { canonical: "/families" },
};

export default function Families() {
  const cap = org.awardCap.toLocaleString();
  return (
    <section className="section tight">
      <div className="wrap grid-2" style={{ alignItems: "start", gap: 48 }}>
        <div>
          <div className="eyebrow">For families</div>
          <h1 className="page-title compact">Free tutoring for your child, up to ${cap} a year.</h1>
          <p className="lede compact">
            For NYC students in kindergarten through grade 12, public school students first. We pay the tutor directly,
            so you never pay anything. Applying is free and separate from donating.
          </p>
          <NycDefinition />
          <div className="faq compact">
            <details>
              <summary>Who qualifies</summary>
              <ul>
                <li>Students in kindergarten through grade 12 who live in New York City (see below).</li>
                <li>Household income under the federal limit for your area and family size, about three times the area&apos;s median income. Many families qualify.</li>
                <li>Public school students come first. Students at other schools can also apply.</li>
              </ul>
            </details>
            <details>
              <summary>What &quot;lives in New York City&quot; means</summary>
              <ul>{NYC_RULE_POINTS.map((p) => <li key={p}>{p}</li>)}</ul>
            </details>
            <details>
              <summary>What happens next, and when</summary>
              <ol>
                <li>Now: join the interest list. It takes two minutes.</li>
                <li>Spring 2027: apply and pick an <Link href="/tutors">approved tutoring provider</Link> near you. We send a secure link to confirm your income.</li>
                <li>August 2027 (planned): first awards go out. Tutoring is planned to start in September, and we pay the provider directly.</li>
                <li>Rest of the school year: gifts keep coming in, so we fund more students from the waitlist as money arrives.</li>
              </ol>
            </details>
            <details>
              <summary>How awards are decided</summary>
              <p>
                Our board&apos;s Scholarship Committee decides, never a tutoring provider, and never based on donations. If
                there isn&apos;t enough money for every eligible student, we fund them in this order:
              </p>
              <ol>
                <li>Students who had a scholarship from us last year.</li>
                <li>Their brothers and sisters.</li>
                <li>All other eligible students: public school students first, then lowest household income relative to the limit. Exact ties go to a random draw.</li>
              </ol>
              <p className="small">
                The first two steps are required by federal law. Each award is a full amount, up to ${cap}, set each
                spring. Students we can&apos;t fund yet go on a waitlist in the same order. <Link href="/faq">More in the FAQ</Link>.
              </p>
            </details>
          </div>
        </div>
        {familyApplicationsOpen() ? (
          <div className="card compact">
            <h3>Applications are open</h3>
            <p className="muted">About 10 minutes. You&apos;ll choose a tutoring provider as part of the application.</p>
            <div className="btn-row">
              <Link href="/families/apply" className="btn">Apply now</Link>
              <Link href="/tutors" className="btn secondary">Browse providers</Link>
            </div>
          </div>
        ) : (
          <div className="card compact">
            <h3>Join the 2027–28 interest list</h3>
            <FamilyForm />
          </div>
        )}
      </div>
    </section>
  );
}
