import Link from "next/link";
import { FamilyApplication } from "@/components/FamilyApplication";
import { FamilyForm } from "@/components/Forms";
import { familyApplicationsOpen, onlineTutoringAllowed, org } from "@/lib/config";
import { listApprovedProviders } from "@/lib/providers";

export const metadata = {
  title: "Apply for a tutoring scholarship",
  description: "Apply for a tutoring scholarship of up to $1,700 for your NYC K–12 student and choose an approved tutoring provider.",
  alternates: { canonical: "/families/apply" },
};
export const dynamic = "force-dynamic";

export default async function Apply({ searchParams }: { searchParams: Promise<{ provider?: string }> }) {
  const { provider } = await searchParams;

  if (!familyApplicationsOpen()) {
    return (
      <section className="section">
        <div className="wrap grid-2" style={{ alignItems: "start", gap: 56 }}>
          <div>
            <div className="eyebrow">Scholarship application</div>
            <h1 className="page-title">Applications open in spring 2027.</h1>
            <p className="lede">
              Join the interest list and we&apos;ll email you the day applications open, with the list of approved
              tutoring providers to choose from.
            </p>
            <p className="muted">
              Scholarships cover up to ${org.awardCap.toLocaleString()} a year of tutoring per child, paid straight to the
              provider. <Link href="/families">How it works</Link>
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

  const providers = await listApprovedProviders();
  const preselected = provider ? Number(provider) : undefined;

  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="eyebrow">Scholarship application</div>
        <h1 className="page-title">Apply for a tutoring scholarship.</h1>
        <p className="lede">
          About 10 minutes. Tell us about your family, then choose a tutoring provider. If your child is awarded a
          scholarship, we pay the provider directly, up to ${org.awardCap.toLocaleString()} a year.
        </p>
        <div className="card" style={{ marginTop: 24 }}>
          <FamilyApplication providers={providers} preselected={preselected} online={onlineTutoringAllowed()} />
        </div>
      </div>
    </section>
  );
}
