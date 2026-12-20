import Link from "next/link";
import { ProviderForm } from "@/components/Forms";
import { onlineTutoringAllowed } from "@/lib/config";

export const metadata = {
  title: "Provider application",
  description: "Apply to become an approved Neighborhood Learning Fund tutoring provider in New York City.",
  alternates: { canonical: "/providers/apply" },
};

export default function ProviderApply() {
  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="eyebrow">Provider application</div>
        <h1 className="page-title">Apply to become an approved provider.</h1>
        <p className="lede">
          About 10 minutes. We review every application within two weeks. <Link href="/providers">What we ask of providers</Link>
        </p>
        <div className="card" style={{ marginTop: 24 }}>
          <ProviderForm online={onlineTutoringAllowed()} />
        </div>
      </div>
    </section>
  );
}
