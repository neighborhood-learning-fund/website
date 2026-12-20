import Link from "next/link";
import { org, orgStatus } from "@/lib/config";

export default function Home() {
  const approved = orgStatus() === "approved";
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">A New York nonprofit for public school students</div>
            <h1>Tutoring for every kid on the block, funded by the neighbors.</h1>
            <p className="lede">
              {org.name} pays for tutoring, reading and math help, and special-needs support for New York students.
              Your gift can come back to you as a federal tax credit.
            </p>
            <div className="btn-row">
              <Link href="/donate" className="btn">{approved ? "Give $1,700" : "Get notified when giving opens"}</Link>
              <Link href="/families" className="btn secondary">I&apos;m a parent</Link>
            </div>
          </div>
          <aside className="credit-card" aria-label="How the tax credit works">
            <div className="eyebrow">How a $1,700 gift works</div>
            <div className="credit-row"><span>You give in 2027</span><strong>$1,700</strong></div>
            <div className="credit-row"><span>Federal tax credit on your 2027 return</span><strong>−$1,700</strong></div>
            <div className="credit-total"><span>Your net cost, if you owe at least $1,700 in federal income tax</span><strong>$0</strong></div>
          </aside>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="eyebrow">How it works</div>
          <h2>Three steps, and a child gets a tutor.</h2>
          <div className="grid-3" style={{ marginTop: 32 }}>
            <div className="card">
              <div className="step-num">1</div>
              <h3>You give</h3>
              <p className="muted">Give up to $1,700 by bank transfer or card. Married couples can each give, up to $3,400 together.</p>
            </div>
            <div className="card">
              <div className="step-num">2</div>
              <h3>A student gets a tutor</h3>
              <p className="muted">Families choose an approved tutor. We pay the tutor directly, so families never front the money.</p>
            </div>
            <div className="card">
              <div className="step-num">3</div>
              <h3>You claim the credit</h3>
              <p className="muted">By January 31 we send your acknowledgment and donor number. You claim it on IRS Form 8525 when you file.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid-2" style={{ alignItems: "center" }}>
          <div>
            <div className="eyebrow">Where the money goes</div>
            <h2>At least 90 cents of every dollar pays for tutoring.</h2>
            <p className="muted">
              Federal law requires scholarship organizations to spend at least 90 percent of their income on
              scholarships. We keep tax-credit gifts in a separate account, and we publish our numbers every year.
            </p>
            <Link href="/about">See how we&apos;re run</Link>
          </div>
          <div className="grid-2">
            <div className="card"><div className="stat">90%+</div><p className="muted small">of income to scholarships, by law</p></div>
            <div className="card"><div className="stat">$0</div><p className="muted small">up front for families. We pay tutors directly</p></div>
            <div className="card"><div className="stat">K–12</div><p className="muted small">students across New York</p></div>
            <div className="card"><div className="stat">${org.awardCap.toLocaleString()}</div><p className="muted small">scholarship per student, per year</p></div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap grid-2">
          <div className="card">
            <h3>For parents</h3>
            <p className="muted">
              If your child attends a New York public school, you may qualify for a tutoring scholarship. Applying is free
              and separate from donating. Tell us what help your child needs and we&apos;ll reach out when applications open
              for the 2027–28 school year.
            </p>
            <Link href="/families" className="btn secondary">Join the family list</Link>
          </div>
          <div className="card">
            <h3>For tutors and programs</h3>
            <p className="muted">
              Tutoring companies, nonprofits and after-school programs can apply to be paid directly for the students
              they serve.
            </p>
            <Link href="/providers" className="btn secondary">Become a provider</Link>
          </div>
        </div>
      </section>
    </>
  );
}
