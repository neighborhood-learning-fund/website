import { FamilyForm } from "@/components/Forms";
import { org } from "@/lib/config";

export const metadata = { title: `For families — ${org.name}` };

export default function Families() {
  return (
    <section className="section">
      <div className="wrap grid-2" style={{ alignItems: "start", gap: 56 }}>
        <div>
          <div className="eyebrow">For families</div>
          <h1>Free tutoring for your child, paid for by your neighbors.</h1>
          <p className="lede">
            We give scholarships of up to ${org.awardCap.toLocaleString()} a year for tutoring, reading and math help,
            and special-needs support. We pay the tutor directly, so you never pay up front.
          </p>
          <h3>Who qualifies</h3>
          <ul className="muted">
            <li>Students in kindergarten through grade 12 who live in New York.</li>
            <li>Household income under the federal limit for your county and family size. Most families qualify.</li>
            <li>Public school students come first. Students at other schools can also apply.</li>
          </ul>
          <h3>What happens next</h3>
          <ol className="muted">
            <li>Join the interest list. It takes two minutes.</li>
            <li>When applications open in spring 2027, we send a secure link to confirm your income.</li>
            <li>You pick an approved tutor, and we pay them directly.</li>
          </ol>
          <p className="small muted">
            Students who got a scholarship last year, and their brothers and sisters, get priority the next year, as
            federal law requires.
          </p>
        </div>
        <div className="card">
          <h3>Join the 2027–28 interest list</h3>
          <FamilyForm />
        </div>
      </div>
    </section>
  );
}
