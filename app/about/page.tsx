import { org, statusText } from "@/lib/config";

export const metadata = {
  title: "About",
  description: "Neighborhood Learning Fund, Inc. is a New York nonprofit scholarship granting organization that funds tutoring for NYC public school students.",
  alternates: { canonical: "/about" },
};

const BOARD = [
  { name: "Benjamin Bradlow", role: "Founder, President, Treasurer and Chair of the Board", email: "ben@neighborhoodlearningfund.org" },
  { name: "Jacob Federici", role: "Secretary and Director", email: "jacob@neighborhoodlearningfund.org" },
  { name: "Jagar Nath Bhan", role: "Director", email: "jagar@neighborhoodlearningfund.org" },
];

export default function About() {
  return (
    <>
      <section className="section">
        <div className="wrap narrow">
          <div className="eyebrow">About</div>
          <h1>A community fund for NYC learners.</h1>
          <p className="lede">
            {org.legalName} is an independent nonprofit that turns federal tax-credit gifts into tutoring for New York
            students in kindergarten through grade 12, with priority for public school students.
          </p>
          <p className="muted">
            We operate under Section 25F of the Internal Revenue Code. We are not a government agency, and we
            don&apos;t run a school. We fund help that families choose from approved providers.
          </p>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="eyebrow">How we&apos;re run</div>
          <h2>Rules we follow.</h2>
          <div className="grid-3" style={{ marginTop: 28 }}>
            <div className="card top-sky"><h3>90% or more to scholarships</h3><p className="muted">Federal law requires it. Our Treasurer reports the ratio to the board at every meeting.</p></div>
            <div className="card top-green"><h3>A separate account</h3><p className="muted">Tax-credit gifts sit in their own bank account, apart from operating funds.</p></div>
            <div className="card top-yellow"><h3>Fair, written criteria</h3><p className="muted">Awards follow verified income and federal priority rules. Donors never pick recipients.</p></div>
            <div className="card top-red"><h3>No insider awards</h3><p className="muted">Directors, officers, major donors and their families can&apos;t receive scholarships.</p></div>
            <div className="card top-purple"><h3>Independent board</h3><p className="muted">Most directors are independent, and anyone with a conflict sits out the vote.</p></div>
            <div className="card top-orange"><h3>Public filings</h3><p className="muted">We file Form 990 with the IRS and CHAR500 with the New York Attorney General every year.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid-2">
          <div>
            <div className="eyebrow">Board of directors</div>
            {BOARD.some((b) => b.name.startsWith("[")) ? (
              <p className="muted">Our founding board of three directors is being seated in December 2026. Their names will be listed here.</p>
            ) : (
              BOARD.map((b, i) => (
                <p key={i}><strong>{b.name}</strong><br /><span className="muted">{b.role}</span><br /><a href={`mailto:${b.email}`} className="small">{b.email}</a></p>
              ))
            )}
          </div>
          <div>
            <div className="eyebrow">Organization</div>
            <p>
              {org.legalName}
              <br />
              EIN {org.ein}
              <br />
              501(c)(3): {statusText().aboutExempt}
              <br />
              New York SGO list: {statusText().aboutList}
            </p>
            <p>General questions: <a href={`mailto:${org.email}`}>{org.email}</a></p>
            <p className="muted small">Annual reports and Form 990 will be posted here after our first year.</p>
          </div>
        </div>
      </section>
    </>
  );
}
