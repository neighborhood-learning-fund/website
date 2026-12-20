import { ProviderForm } from "@/components/Forms";
import { org } from "@/lib/config";

export const metadata = { title: "For tutors and programs" };

export default function Providers() {
  return (
    <section className="section">
      <div className="wrap grid-2" style={{ alignItems: "start", gap: 56 }}>
        <div>
          <div className="eyebrow">For tutors and programs</div>
          <h1 className="page-title">Get paid directly to tutor New York students.</h1>
          <p className="lede">
            We approve established tutoring companies, nonprofits and after-school academic programs. Families choose
            from approved providers, and we pay you against itemized invoices.
          </p>
          <h3>What we ask of providers</h3>
          <ul className="muted">
            <li>You&apos;re an established business or nonprofit offering academic tutoring or educational services.</li>
            <li>You comply with the background-check and child-safety laws that apply to you, and screen everyone who works with students.</li>
            <li>You invoice us directly with student, dates, hours and service, and don&apos;t bill families for covered amounts.</li>
            <li>You keep service records for seven years.</li>
          </ul>
        </div>
        <div className="card">
          <h3>Apply to become a provider</h3>
          <ProviderForm />
        </div>
      </div>
    </section>
  );
}
