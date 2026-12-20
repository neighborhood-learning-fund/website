import { LegalPage } from "@/components/Legal";
import { org } from "@/lib/config";

export const metadata = {
  title: "Privacy policy",
  description: `How ${org.name} collects, uses and protects information from donors, families and tutoring providers.`,
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="December 20, 2026"
      intro={`${org.legalName} ("we") runs this website and a tutoring scholarship program for New York City students. This policy explains what we collect, why, and who sees it. We never sell or rent personal information, and we never show advertising.`}
      sections={[
        {
          h: "What we collect",
          ul: [
            "Donors: name, email, mailing address, gift amount and date, and the donor number we assign for your tax credit. Payments are handled by Stripe. We never see or store your full card or bank account number.",
            "Families: the parent or guardian's name, email, phone and address; household size and income range; and each student's first name, grade, school, subjects and tutoring provider choices. Before an award we may ask for documents to confirm household income.",
            "Tutoring providers: business and contact details, services, locations, and the screening and insurance information we need to approve a provider.",
            "Email list: your email address if you ask to be notified.",
            "Website use: pages viewed, which homepage version you saw, buttons clicked, time on page and device type (phone or computer). This is tied to a random ID, not your name. Our hosts also keep standard server logs, such as IP address and browser type, for security.",
          ],
        },
        {
          h: "How we use it",
          ul: [
            "To run the scholarship program: review applications, confirm eligibility, award scholarships and pay tutoring providers.",
            "To process gifts and send the written acknowledgment and donor number you need to claim the Federal Scholarship Tax Credit.",
            "To meet our legal duties, including reports to the IRS, the U.S. Treasury and New York State.",
            "To send you updates you asked for. Every email has a way to stop them.",
            "To understand which pages help people, so we can improve the site.",
          ],
        },
        {
          h: "Who sees it",
          ul: [
            "Our staff and directors, only as needed to run the program.",
            "The tutoring provider a family chooses, which receives the student's name, grade and scholarship details needed to deliver tutoring and bill us.",
            "Service providers that run our systems for us under contract: Vercel (website hosting), Supabase (database), Stripe (payments) and Google Workspace (email and documents).",
            "Government agencies when the law requires it, for example IRS and New York State reporting.",
            "Never donors. Donors do not see who receives scholarships, and families do not see who gave. We do not publish donor names without permission.",
          ],
        },
        {
          h: "Children's privacy",
          p: [
            "This website is for adults: donors, parents and guardians, and tutoring providers. It is not directed to children, and we do not knowingly collect personal information directly from children under 13. Information about students comes from their parent or guardian.",
            `A parent or guardian can ask to see, correct or delete their child's information at any time by emailing [${org.email}](mailto:${org.email}). If we learn that a child under 13 sent us personal information directly, we will delete it.`,
          ],
        },
        {
          h: "Cookies",
          p: [
            "We use a small number of our own cookies and no advertising or third-party tracking cookies:",
          ],
          ul: [
            "nlf_vid: a random visitor ID used to count visits and measure which pages work (up to one year).",
            "nlf_ab_home: remembers which version of the homepage you saw, so it stays the same (up to one year).",
            "nlf_admin: keeps staff signed in to our admin page. Visitors never get this cookie.",
            "Stripe sets its own cookies on its checkout page to prevent fraud. See Stripe's privacy policy.",
          ],
        },
        {
          h: "Your choices",
          ul: [
            "You can block or delete cookies in your browser. The site still works.",
            `You can ask us to see, correct or delete your information by emailing [${org.email}](mailto:${org.email}). Some records, such as gift records and scholarship files, must be kept for a period required by tax law; we will tell you if that applies.`,
            "You can unsubscribe from any email we send.",
          ],
        },
        {
          h: "How long we keep it",
          p: [
            "We keep gift, scholarship and payment records for at least seven years to meet IRS and New York record-keeping rules, then delete or anonymize them. Interest-list entries that never become applications are deleted after two years. Income documents are deleted once eligibility is decided, except where the law requires us to keep them.",
          ],
        },
        {
          h: "Security",
          p: [
            "Information is encrypted in transit, stored with access limited to the people who need it, and income documents are kept in a restricted folder. No system is perfectly secure; if a breach affects your information we will notify you as New York law requires.",
          ],
        },
        {
          h: "Changes and contact",
          p: [
            `If we change this policy we will update the date above. Questions: [${org.email}](mailto:${org.email}).`,
          ],
        },
      ]}
    />
  );
}
