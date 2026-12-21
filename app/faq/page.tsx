import { org } from "@/lib/config";

export const metadata = {
  title: "FAQ",
  description: "How the federal scholarship tax credit (Section 25F, the Education Freedom Tax Credit) works in New York: who can give, how to claim it, who qualifies, and how tutoring scholarships are awarded.",
  alternates: { canonical: "/faq" },
};

const FAQ: { q: string; a: string }[] = [
  {
    q: "What is this tax credit called?",
    a: "It goes by several names: the Federal Scholarship Tax Credit, the Education Freedom Tax Credit, and Section 25F of the Internal Revenue Code. It starts January 1, 2027. New York opted in, so New Yorkers and anyone else in the country can claim it by giving to an approved New York scholarship organization like us.",
  },
  {
    q: "Does my gift really cost me nothing?",
    a: "If you owe at least $1,700 in federal income tax, a $1,700 gift reduces your federal tax by $1,700 through the Federal Scholarship Tax Credit. The credit is nonrefundable: it can lower your tax to zero but won't create a refund beyond what you owe. Unused credit can carry forward up to five years. Please check with your tax advisor.",
  },
  {
    q: "How much can I give for the credit?",
    a: "Up to $1,700 per person per year. Married couples filing jointly can claim up to $3,400 if each spouse gives separately. You can give more, but only $1,700 per person counts toward the credit.",
  },
  {
    q: "How do I claim it?",
    a: "By January 31 of the following year we send a written acknowledgment with your total and your unique donor number. You enter them on IRS Form 8525 when you file. Gifts made in 2027 are claimed on 2027 returns filed in 2028.",
  },
  {
    q: "Can I choose which student my gift helps?",
    a: "No. Federal law bars designating gifts for a particular student, and donors have no role in choosing recipients or tutoring providers. That includes your own children: a donor's child can apply like any other family, and giving never affects who gets a scholarship.",
  },
  {
    q: "Is this a government program?",
    a: "No. We're an independent New York nonprofit. The federal government provides the tax credit; New York decides which organizations are on its approved list.",
  },
  {
    q: "I don't live in New York. Can I give?",
    a: "Generally yes. The credit depends on giving to an organization on a participating state's list, not on where you live. Check with your tax advisor about your situation.",
  },
  {
    q: "Which students qualify?",
    a: "For 2027–28, New York City students in kindergarten through grade 12 who are eligible to attend public school, with household income at or under the federal limit for their county and family size (300 percent of the area median income). Many families qualify. Children and relatives of our directors, officers and major donors can't receive scholarships.",
  },
  {
    q: "Who decides who gets a scholarship?",
    a: "Our board's Scholarship Committee approves every award, and a person reviews every approval and denial. Tutoring providers have no say in who gets a scholarship, and the committee never sees whether a family has donated.",
  },
  {
    q: "What if there isn't enough money for every eligible student?",
    a: "Eligible students are ranked in this order: (1) students who had a scholarship from us last year; (2) their brothers and sisters; (3) all other eligible students, public school students first, then lowest household income relative to the limit. Exact ties are broken by random draw. The first two steps are required by federal law. Students we can't fund go on a waitlist and are funded in order as more gifts come in.",
  },
  {
    q: "When do scholarships start?",
    a: "Families apply in spring 2027, and the first awards are planned for August 2027, with tutoring planned to start in September. Gifts arrive all year, so we award in rounds: the first round uses what we've raised by summer, and we fund more students from the waitlist as new gifts come in.",
  },
  {
    q: "How much is each scholarship?",
    a: "Up to $1,700 per student per school year, the same as the most one person can give for the tax credit, so one full gift funds ~1 student's year of tutoring. The board sets the amount each spring based on what has been raised. We give full awards to as many students as funds allow rather than splitting small amounts across everyone, and at least 90 percent of what we raise goes to scholarships.",
  },
  {
    q: "Can I appeal a decision?",
    a: "Yes. Families are told in writing and can ask once for reconsideration within 30 days.",
  },
  {
    q: "Do families have to donate to get a scholarship?",
    a: "No. Applying for a scholarship is free and completely separate from giving. Families never pay us anything, and donors can't direct their gift to a particular child.",
  },
  {
    q: "What does a scholarship pay for?",
    a: "Tutoring, reading and math help, special-needs support and after-school academic programs from approved providers, up to the scholarship amount. We pay providers directly, so families never pay up front for covered services.",
  },
  {
    q: "How much goes to overhead?",
    a: "Very little. Nobody is paid in 2027: our founders and directors are volunteers. We expect running costs (filing fees, software, payment processing and an outside accountant's review) to be about 3 percent of what we raise in 2027. The law caps running costs at 10 percent, but that is a ceiling, not something anyone takes. Interest earned on the account goes to scholarships too. We keep tax-credit gifts in a separate account and publish our numbers every year.",
  },
];

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Faq() {
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <div className="wrap narrow">
        <div className="eyebrow">FAQ</div>
        <h1>Frequently asked questions</h1>
        <div className="faq" style={{ marginTop: 24 }}>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
