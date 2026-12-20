import { LegalPage } from "@/components/Legal";
import { org } from "@/lib/config";

export const metadata = {
  title: "Terms of use",
  description: `Terms for using the ${org.name} website, giving, and applying for tutoring scholarships.`,
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <LegalPage
      title="Terms of use"
      updated="December 20, 2026"
      intro={`By using this website you agree to these terms. They are written to be short and plain. Our [privacy policy](/privacy) explains how we handle information.`}
      sections={[
        {
          h: "Information, not tax advice",
          p: [
            "Our pages and guides explain the Federal Scholarship Tax Credit in general terms. They are not tax, legal or financial advice. Whether you can use the credit, and how much, depends on your own taxes. Please ask a tax professional.",
          ],
        },
        {
          h: "Gifts",
          ul: [
            "Gifts are voluntary and go to the scholarship program as a whole. You cannot choose or influence which student receives a scholarship, and giving never affects whether your own child or any relative receives one.",
            "Whether a gift qualifies for the credit depends on federal law and on our being on New York's approved list for that year. We will tell you on our site and in your acknowledgment if a gift does not qualify.",
            `Gifts are generally final. If you were charged in error or gave the wrong amount, email [${org.email}](mailto:${org.email}) within 30 days and we will correct it.`,
          ],
        },
        {
          h: "Scholarships",
          ul: [
            "Scholarships depend on available funds and on meeting our published eligibility rules and award order. Applying does not guarantee an award.",
            "Information you submit must be true and complete. We may verify it, and we may withdraw an award that was based on false information.",
            "Scholarships pay approved tutoring providers directly. Providers are independent businesses responsible for their own services. We screen them, but we do not employ their tutors.",
          ],
        },
        {
          h: "Using this site",
          ul: [
            "Do not misuse the site: no attempts to break in, overload it, or submit false or automated applications.",
            "Our name, logo and content belong to us. You may share links and quote short passages with credit.",
            "Links to other websites are for convenience. We are not responsible for their content.",
          ],
        },
        {
          h: "Limits",
          p: [
            "We work to keep the site accurate and available but provide it as is. To the extent the law allows, we are not liable for indirect losses from using it. These terms are governed by New York law.",
          ],
        },
        {
          h: "Changes and contact",
          p: [`We may update these terms and will change the date above when we do. Questions: [${org.email}](mailto:${org.email}).`],
        },
      ]}
    />
  );
}
