import Link from "next/link";
import { DonateForm, WaitlistForm } from "@/components/Forms";
import { donationsOpen, org } from "@/lib/config";

export const metadata = {
  title: "Give",
  description: "Give up to $1,700 to fund tutoring for NYC public school students and claim it back as a dollar-for-dollar federal scholarship tax credit (the Education Freedom Tax Credit).",
  alternates: { canonical: "/donate" },
};

export default function DonatePage() {
  const open = donationsOpen();
  return (
    <section className="section">
      <div className="wrap grid-2" style={{ alignItems: "start", gap: 56 }}>
        <div>
          <div className="eyebrow">Give</div>
          <h1 className="page-title">Turn your federal taxes into a tutor for an NYC kid.</h1>
          <p className="lede">
            Give up to ${org.creditCap.toLocaleString()} and claim a dollar-for-dollar federal tax credit on your 2027
            return, if you owe at least that much in federal income tax.
          </p>
          <ul className="muted">
            <li>Credit is up to $1,700 per person, or $3,400 for a married couple who each give.</li>
            <li>You receive your acknowledgment and donor number by January 31.</li>
            <li>You claim the credit on IRS Form 8525 with your 2027 return.</li>
            <li>Gifts made in 2027 pay for tutoring in the 2027–28 school year, starting in September.</li>
            <li>Gifts go to the shared scholarship fund. They can&apos;t be designated for a particular student or tutoring provider.</li>
          </ul>
          <p className="small muted">
            Looking for tutoring help for your child? You don&apos;t need to give. <Link href="/families">Apply on the families page</Link>.
          </p>
          <p className="small muted">
            Questions? See the <Link href="/faq">FAQ</Link> or email <a href={`mailto:${org.email}`}>{org.email}</a>.
          </p>
        </div>
        <div className="card">
          {open ? (
            <DonateForm creditCap={org.creditCap} />
          ) : (
            <>
              <h3>Donations open soon</h3>
              <p className="muted">
                We&apos;ve applied to join New York&apos;s 2027 list of approved scholarship granting organizations.
                Gifts only qualify for the credit once we&apos;re on the published list, expected by February 15,
                2027. Leave your email and we&apos;ll let you know the day giving opens.
              </p>
              <WaitlistForm />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
