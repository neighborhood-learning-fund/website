import Link from "next/link";
import { org } from "@/lib/config";

export const metadata = { title: "Thank you" };

export default function Thanks() {
  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="eyebrow">Thank you</div>
        <h1>Your gift is on its way to a tutor.</h1>
        <p className="lede">
          We&apos;ll email your receipt as soon as your payment goes through. Bank transfers take a few business days
          to clear. By January 31 we&apos;ll send your year-end acknowledgment with your donor number for IRS Form 8525.
        </p>
        <p className="muted">
          Married? Your spouse can give separately under their own name to receive their own donor number.
        </p>
        <div className="btn-row">
          <Link href="/donate" className="btn secondary">Give for a spouse</Link>
          <Link href="/" className="btn">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
