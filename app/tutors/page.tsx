import Link from "next/link";
import { TutorDirectory } from "@/components/TutorDirectory";
import { familyApplicationsOpen, onlineTutoringAllowed, org } from "@/lib/config";
import { listApprovedProviders } from "@/lib/providers";

export const metadata = {
  title: "Find a tutor",
  description: "Approved tutoring providers in all five boroughs that accept Neighborhood Learning Fund scholarships for NYC K–12 students.",
  alternates: { canonical: "/tutors" },
};
export const revalidate = 300;

export default async function Tutors() {
  const providers = await listApprovedProviders();
  const applyOpen = familyApplicationsOpen();
  const online = onlineTutoringAllowed();

  return (
    <section className="section">
      <div className="wrap">
        <div className="eyebrow">Approved providers</div>
        <h1 className="page-title">Find a tutor near you.</h1>
        <p className="lede" style={{ maxWidth: 760 }}>
          Every provider here has signed our agreement, uses qualified, background-checked tutors and meets{" "}
          {online ? "in person outside your home or by live video" : "in person outside your home"}. Pick one, and if your child gets a scholarship, we pay them directly, up to $
          {org.awardCap.toLocaleString()} a year.
        </p>

        {providers.length === 0 ? (
          <div className="card" style={{ marginTop: 32 }}>
            <h3>Our first providers are being approved now.</h3>
            <p className="muted">
              We&apos;re signing tutoring centers and programs in all five boroughs this winter. The list opens here in
              spring 2027, when family applications open.
            </p>
            <div className="btn-row">
              <Link href="/families" className="btn">Join the family interest list</Link>
              <Link href="/providers" className="btn secondary">Run a tutoring program? Apply</Link>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 32 }}>
            {!applyOpen && (
              <div className="callout" style={{ marginBottom: 24 }}>
                Family applications open in spring 2027. <Link href="/families">Join the interest list</Link> and
                we&apos;ll email you the day they open.
              </div>
            )}
            <TutorDirectory providers={providers} applyOpen={applyOpen} online={online} />
          </div>
        )}
      </div>
    </section>
  );
}
