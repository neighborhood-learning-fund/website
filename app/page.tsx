import Link from "next/link";
import { HeroArt } from "@/components/HeroArt";
import { org, orgStatus } from "@/lib/config";

function Icon({ d }: { d: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  heart: "M12 21s-7-4.4-9.3-9A5.3 5.3 0 0 1 12 6.2 5.3 5.3 0 0 1 21.3 12C19 16.6 12 21 12 21z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z M9 12l2 2 4-4",
  bank: "M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",
  users: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
};

export default function Home() {
  const approved = orgStatus() === "approved";
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">A New York nonprofit for public school students</div>
            <h1>
              Tutoring for every kid on the block, <span className="hl">funded by the neighbors.</span>
            </h1>
            <p className="lede">
              {org.name} pays for tutoring, reading and math help, and special-needs support for New York students.
              Your gift can come back to you as a federal tax credit.
            </p>
            <div className="btn-row">
              <Link href="/donate" className="btn">{approved ? "Give $1,700" : "Get notified when giving opens"}</Link>
              <Link href="/families" className="btn secondary">Get tutoring for my child</Link>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="center">
            <div className="eyebrow">Three ways in</div>
            <h2>Give, get help, or teach.</h2>
            <p className="lede">Giving and getting a scholarship are completely separate. Families never pay or give anything.</p>
          </div>
          <div className="grid-3" style={{ marginTop: 40 }}>
            <div className="split-card donors">
              <span className="tag">For donors</span>
              <h3>Give up to $1,700</h3>
              <p>Claim it back dollar for dollar as a federal tax credit, if you owe at least that much in federal income tax.</p>
              <div className="btn-row"><Link href="/donate" className="btn">Give</Link></div>
            </div>
            <div className="split-card families">
              <span className="tag">For families</span>
              <h3>Up to ${org.awardCap.toLocaleString()} a year in tutoring</h3>
              <p>For K–12 students in New York. Pick an approved tutor and we pay them directly. Applying is free.</p>
              <div className="btn-row"><Link href="/families" className="btn dark">Join the family list</Link></div>
            </div>
            <div className="split-card providers">
              <span className="tag">For tutors</span>
              <h3>Get paid to tutor local kids</h3>
              <p>Tutoring companies, nonprofits and after-school programs can apply to be paid directly for students they serve.</p>
              <div className="btn-row"><Link href="/providers" className="btn secondary">Become a provider</Link></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap grid-2" style={{ alignItems: "center", gap: 56 }}>
          <div>
            <div className="eyebrow">How a gift works</div>
            <h2>Your federal taxes, turned into a tutor.</h2>
            <div style={{ display: "grid", gap: 22, marginTop: 28 }}>
              <div style={{ display: "flex", gap: 16 }}>
                <div className="step-num c-red">1</div>
                <div><h3>You give</h3><p className="muted">Up to $1,700 by bank transfer or card. Married couples can each give, up to $3,400 together.</p></div>
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <div className="step-num c-yellow">2</div>
                <div><h3>A student gets a tutor</h3><p className="muted">Families choose an approved tutor. We pay the tutor directly, so families never front the money.</p></div>
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <div className="step-num c-green">3</div>
                <div><h3>You claim the credit</h3><p className="muted">By January 31 we send your acknowledgment and donor number. You claim it on IRS Form 8525 when you file.</p></div>
              </div>
            </div>
          </div>
          <aside className="credit-card" aria-label="How the tax credit works">
            <div className="eyebrow">A $1,700 gift, by the numbers</div>
            <div className="credit-row"><span>You give in 2027</span><strong>$1,700</strong></div>
            <div className="credit-row"><span>Federal tax credit on your 2027 return</span><strong>−$1,700</strong></div>
            <div className="credit-total"><span>Your net cost, if you owe at least $1,700 in federal income tax</span><strong>$0</strong></div>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="eyebrow">At a glance</div>
          <h2>Simple rules, set by federal law.</h2>
          <div className="grid-4" style={{ marginTop: 32 }}>
            <div className="stat-card c-red"><div className="stat">$1,700</div><p className="muted small">federal credit per person, $3,400 per couple</p></div>
            <div className="stat-card c-yellow"><div className="stat">${org.awardCap.toLocaleString()}</div><p className="muted small">scholarship per student, per year</p></div>
            <div className="stat-card c-green"><div className="stat">90%+</div><p className="muted small">of income must go to scholarships</p></div>
            <div className="stat-card c-purple"><div className="stat">K–12</div><p className="muted small">students across New York</p></div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="eyebrow">How we&apos;re run</div>
          <h2>Built to be trusted with your money.</h2>
          <div className="grid-3" style={{ marginTop: 32 }}>
            <div className="card top-sky"><div className="icon-dot c-sky"><Icon d={ICONS.bank} /></div><h3>A separate account</h3><p className="muted">Tax-credit gifts sit in their own bank account, apart from operating funds.</p></div>
            <div className="card top-green"><div className="icon-dot c-green"><Icon d={ICONS.shield} /></div><h3>Fair, written criteria</h3><p className="muted">Awards follow verified income and federal priority rules. Donors never pick recipients.</p></div>
            <div className="card top-orange"><div className="icon-dot c-orange"><Icon d={ICONS.receipt} /></div><h3>Public filings</h3><p className="muted">We file Form 990 with the IRS and CHAR500 with the New York Attorney General every year.</p></div>
          </div>
          <p style={{ marginTop: 24 }}><Link href="/about">See all of our rules →</Link></p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="cta-band">
            <div>
              <h2>Help a kid on your block catch up.</h2>
              <p>{approved ? "Give up to $1,700 today and claim it back on your 2027 taxes." : "We open for gifts once New York publishes its 2027 list. Get an email the day we do."}</p>
            </div>
            <div className="btn-row" style={{ marginTop: 0, justifyContent: "flex-end" }}>
              <Link href="/donate" className="btn dark">{approved ? "Give now" : "Get notified"}</Link>
              <Link href="/faq" className="btn secondary">Read the FAQ</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
