import { org } from "@/lib/config";

export const metadata = { title: "FAQ" };

const FAQ: { q: string; a: string }[] = [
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
    a: "New York students in kindergarten through grade 12 who are eligible to attend public school, with household income under the federal limit for their county and family size (about three times the area median income). Many families qualify. Public school students get priority, followed by federal priority for returning students and their siblings.",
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
    a: "No more than 10 percent of our income, by law. We keep tax-credit gifts in a separate account and publish our numbers every year.",
  },
];

export default function Faq() {
  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="eyebrow">FAQ</div>
        <h1>Questions, answered plainly.</h1>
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
