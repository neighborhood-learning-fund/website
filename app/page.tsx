import Link from "next/link";
import { HeroArt } from "@/components/HeroArt";
import { HomeExperiment } from "@/components/HomeExperiment";
import { org } from "@/lib/config";
import { donationGate } from "@/lib/gate";

export const metadata = { alternates: { canonical: "/" } };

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
  pin: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  school: "M3 21h18M5 21V10l7-5 7 5v11M9 21v-5h6v5M12 10.5h.01",
  check: "M20 6L9 17l-5-5",
  pie: "M21 12A9 9 0 1 1 12 3v9zM14 3.3A9 9 0 0 1 20.7 10H14z",
  tag: "M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 7.5h.01",
  users: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
};

// Re-checked every 5 minutes: gifts open only after the state list AND enough confirmed families.
export const revalidate = 300;

export default async function Home() {
  const approved = (await donationGate()).accepting;
  return (
    <>
      <HomeExperiment />
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">A nonprofit for NYC public school students</div>
            <h1>
              {org.headlineLead} <span className="hl">{org.headlineHighlight}</span>
            </h1>
            <ul className="lede lede-list">
              <li><strong>Give up to $1,700. A full $1,700 gift funds ~1 NYC public school student&apos;s year of tutoring.</strong></li>
              <li>Claim it back dollar for dollar as a federal tax credit, if you owe at least that much in federal income tax.</li>
              <li>No kids needed: anyone who owes federal income tax can give.</li>
              <li>Your gift stays in NYC, paid straight to vetted local tutors.</li>
            </ul>
            <div className="btn-row">
              <Link href="/donate" className="btn">{approved ? "Give up to $1,700" : "Get notified when giving opens"}</Link>
              <Link href="/families" className="btn secondary">Get tutoring for my child</Link>
            </div>
          </div>
          <div className="hero-side">
            <HeroArt />
            <aside className="credit-card hero-card" aria-label="How the tax credit works">
              <div className="eyebrow">How a full $1,700 gift works</div>
              <div className="credit-row"><span>You give in 2027</span><strong>$1,700</strong></div>
              <div className="credit-row"><span>Federal tax credit on your 2027 return</span><strong>−$1,700</strong></div>
              <div className="credit-total"><span>Your net cost, if you owe at least $1,700 in federal income tax</span><strong>$0</strong></div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section one-for-one">
        <div className="wrap">
          <div className="center">
            <div className="eyebrow">One gift, one kid</div>
            <h2>$1,700 in. $1,700 back. One kid tutored.</h2>
            <p className="lede">You can give any amount up to $1,700. That maximum is the same as our largest scholarship, so one full gift funds ~1 student&apos;s year of tutoring.</p>
          </div>
          <div className="equation" role="group" aria-label="How one gift becomes one scholarship">
            <div className="eq-tile c-red"><div className="eq-num">$1,700</div><p>you give (any amount up to $1,700)</p></div>
            <div className="eq-sign" aria-hidden="true">=</div>
            <div className="eq-tile c-yellow"><div className="eq-num">$1,700</div><p>back on your federal taxes</p></div>
            <div className="eq-sign eq-arrow" aria-hidden="true">→</div>
            <div className="eq-tile c-green"><div className="eq-num">~1 kid</div><p>a year of tutoring, about 38 hours in a small group</p></div>
          </div>
          <p className="small muted center" style={{ marginTop: 20 }}>Scholarships are up to ${org.awardCap.toLocaleString()} per student per year. At least 90% of what we raise goes to scholarships.</p>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="eyebrow">Why give here</div>
          <h2>Your federal tax, kept on your block.</h2>
          <div className="grid-3" style={{ marginTop: 32 }}>
            <div className="card top-red"><div className="icon-dot c-red"><Icon d={ICONS.tag} /></div><h3>One gift, one kid</h3><p className="muted">Give any amount up to $1,700. A full gift lines up with a $1,700 scholarship, so it&apos;s easy to see where it went.</p></div>
            <div className="card top-sky"><div className="icon-dot c-sky"><Icon d={ICONS.school} /></div><h3>Built for public school kids</h3><p className="muted">Public school students come first, and we only fund tutoring. Never private school tuition.</p></div>
            <div className="card top-yellow"><div className="icon-dot c-yellow"><Icon d={ICONS.pin} /></div><h3>Stays in NYC</h3><p className="muted">Every scholarship goes to an NYC student and an NYC tutor. Not a national pool.</p></div>
            <div className="card top-green"><div className="icon-dot c-green"><Icon d={ICONS.check} /></div><h3>Vetted tutors, paid directly</h3><p className="muted">Approved providers with background checks and rate caps. We pay them, so families never front the money.</p></div>
            <div className="card top-purple"><div className="icon-dot c-purple"><Icon d={ICONS.pie} /></div><h3>90%+ to scholarships</h3><p className="muted">The law requires it. We built our own software, so the rest stays lean.</p></div>
            <div className="card top-orange"><div className="icon-dot c-orange"><Icon d={ICONS.heart} /></div><h3>Costs you nothing</h3><p className="muted">If you owe at least $1,700 in federal income tax, the credit gives it all back. Couples can give up to $3,400.</p></div>
          </div>
        </div>
      </section>

      <section className="section steps-band">
        <div className="wrap">
          <div className="eyebrow">Three steps</div>
          <h2>Your federal taxes, turned into a tutor.</h2>
          <div className="grid-3" style={{ marginTop: 32 }}>
            <div className="card top-red"><div className="step-num c-red">1</div><h3>You give</h3><p className="muted">Up to $1,700 by bank transfer or card. Married couples can each give, up to $3,400 together.</p></div>
            <div className="card top-yellow"><div className="step-num c-yellow">2</div><h3>A student gets a tutor</h3><p className="muted">Families choose an approved tutor. We pay the tutor directly, so families never front the money.</p></div>
            <div className="card top-green"><div className="step-num c-green">3</div><h3>You claim the credit</h3><p className="muted">By January 31 we send your acknowledgment and donor number. You claim it on IRS Form 8525 when you file.</p></div>
          </div>
        </div>
      </section>

      <section className="section alt">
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
              <p>For K–12 students in New York City. Pick an approved tutor and we pay them directly. Applying is free.</p>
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

      <section className="section">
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
              <h2>One gift. One kid&apos;s year of tutoring.</h2>
              <p>{approved ? "Give up to $1,700 today and claim it back on your 2027 taxes, if you owe at least that much." : "We open for gifts once we're on New York's 2027 list and our first families are confirmed for tutoring. Get an email the day we do."}</p>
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
