import type { Guide, GuideSet } from "./types";

const familyBasics = [
  "Students in kindergarten through grade 12 who live in New York City.",
  "Household income under the federal limit for your county and family size: three times the area's median income. Many families qualify.",
  "Public school and charter school students come first. Students at other schools can also apply.",
  "Families never have to donate, and applying is free.",
];

function boroughGuide(
  slug: string,
  borough: Guide["borough"] & string,
  intro: string,
  places: string[],
  local: string[],
): Guide {
  const name = borough === "Bronx" ? "the Bronx" : borough;
  const Name = borough === "Bronx" ? "the Bronx" : borough;
  return {
    slug,
    audience: "family",
    borough,
    title: `Free Tutoring in ${borough === "Bronx" ? "the Bronx" : borough} for Public School Students (2027)`,
    description: `${borough === "Bronx" ? "Bronx" : borough} K–12 students can get tutoring scholarships of up to $1,700 a year, paid straight to an approved tutor. Who qualifies and how to apply.`,
    h1: `Free tutoring for ${borough} public school students`,
    intro,
    sections: [
      {
        h: "What the scholarship covers",
        p: [
          "Neighborhood Learning Fund pays approved tutoring providers directly, up to $1,700 per student per school year. That covers reading and math help, homework help, test preparation, writing, science and special-needs support. Your family never pays up front for covered sessions.",
        ],
      },
      { h: `Who can apply in ${name}`, ul: familyBasics },
      { h: `Neighborhoods we serve in ${name}`, p: [places.join(", ") + "."] },
      { h: `Tutoring in ${Name}: what to know`, ul: local },
      {
        h: "How to get a scholarship",
        ol: [
          "Join the interest list on our [families page](/families). It takes two minutes.",
          "In spring 2027, apply and pick an [approved tutoring provider](/tutors) near you.",
          "We send a secure link to confirm your income.",
          "First awards are planned for August 2027, with tutoring planned to start in September.",
        ],
      },
    ],
    faqs: [
      { q: "Does tutoring have to be in person?", a: "Yes, for now. Federal rules cover tutoring outside the home, at a tutoring center, school, library or community space. If the IRS confirms online tutoring qualifies, we will add online options." },
      { q: "Is the scholarship counted as income?", a: "Under federal law, a qualifying scholarship is generally not counted as income to your family." },
    ],
  };
}

const guides: Guide[] = [
  {
    slug: "federal-scholarship-tax-credit",
    audience: "donor",
    title: "Federal Scholarship Tax Credit Explained: $1,700, 2027",
    description: "Give up to $1,700 and get it all back off your federal taxes. How the new Section 25F credit (Education Freedom Tax Credit) works in New York.",
    h1: "The federal scholarship tax credit, explained",
    intro: "Starting January 1, 2027, you can give up to $1,700 to an approved scholarship organization and take the same amount off your federal income tax. New York has opted in, so the money can fund scholarships for New York students.",
    sections: [
      {
        h: "The short version",
        ul: [
          "Credit: up to $1,700 per person per year, or $3,400 for a married couple who each give.",
          "Dollar for dollar: a $1,700 gift lowers your federal tax by $1,700, if you owe at least that much.",
          "Starts with gifts made on or after January 1, 2027, claimed on your 2027 return in 2028.",
          "Gifts go to a scholarship granting organization (SGO) on a participating state's approved list.",
        ],
      },
      {
        h: "One credit, many names",
        p: ["You will see it called the Federal Scholarship Tax Credit (the IRS's name), the Education Freedom Tax Credit (the Treasury's name), Section 25F of the Internal Revenue Code, or by the bill that created it, the Educational Choice for Children Act. They are all the same credit."],
      },
      {
        h: "How it works",
        ol: [
          "You give cash to an approved SGO, up to $1,700.",
          "The SGO sends you an acknowledgment with a donor number.",
          "You claim the credit on IRS Form 8525 when you file. See [how to claim it](/guides/how-to-claim-scholarship-tax-credit).",
          "The SGO uses at least 90% of what it raises for scholarships to eligible K–12 students.",
        ],
      },
      {
        h: "Who can claim it",
        p: ["Any individual who owes federal income tax. You do not need to itemize. The credit is nonrefundable: it can bring your tax to zero but is not paid out as a refund, and any unused part carries forward for up to five years. Businesses cannot claim it, but employers can help employees give through [payroll](/guides/payroll-giving-scholarship-tax-credit)."],
      },
      {
        h: "What the scholarships pay for",
        p: ["Depending on the SGO: private school tuition, tutoring, special-needs services, after-school academic programs and more. Neighborhood Learning Fund funds only tutoring, for New York City students, with public school students first."],
      },
    ],
    faqs: [
      { q: "Does this take money from public schools?", a: "No state or city school money is involved. The scholarships are funded by private donations, and the donor's federal tax goes down by the same amount." },
      { q: "Can I also take a charitable deduction?", a: "Generally not for the part you take as a credit. See [credit vs. deduction](/guides/tax-credit-vs-charitable-deduction)." },
      { q: "Do I have to live in New York?", a: "No. You can give to an SGO on any participating state's list. See [giving from another state](/guides/give-from-another-state)." },
    ],
  },
  {
    slug: "how-to-claim-scholarship-tax-credit",
    audience: "donor",
    title: "How to Claim the $1,700 Scholarship Tax Credit, Step by Step",
    description: "Give by December 31, 2027, get your donor number by January 31, and claim the credit on Form 8525 with your 2027 return. A plain checklist.",
    h1: "How to claim the scholarship tax credit, step by step",
    intro: "Claiming the federal scholarship tax credit takes three things: a cash gift to an approved scholarship organization, the acknowledgment with your donor number, and Form 8525 when you file.",
    sections: [
      {
        h: "The timeline",
        ul: [
          "January 1 to December 31, 2027: make your gift. Only gifts made in 2027 count for your 2027 return.",
          "By January 31, 2028: the SGO sends your written acknowledgment and donor number.",
          "Tax season 2028: file your 2027 return with Form 8525, Federal Scholarship Tax Credit.",
        ],
      },
      {
        h: "Step by step",
        ol: [
          "Check that the organization is on a participating state's SGO list. The IRS publishes the list.",
          "Give up to $1,700 in cash: bank transfer, card or check. Married couples can each give $1,700.",
          "Keep the acknowledgment. It shows the amount, date, the SGO's name and your donor number.",
          "On Form 8525, list the SGO and your donor number. Tax software asks for these.",
          "If the credit is more than the tax you owe, the rest carries forward for up to five years.",
        ],
      },
      {
        h: "How much to give",
        p: ["The most you can claim is $1,700 per person, and only up to the federal income tax you owe. If you expect to owe less, give less: you can give any amount up to $1,700."],
      },
      {
        h: "Common mistakes",
        ul: [
          "Giving to a group that is not on a state's SGO list. That gift does not qualify.",
          "Expecting a refund. The credit only reduces tax you owe.",
          "Giving through a donor-advised fund or a business. The credit is for an individual's own cash gift.",
        ],
      },
    ],
    faqs: [
      { q: "When will I get my donor number?", a: "Neighborhood Learning Fund sends every 2027 donor an acknowledgment with a donor number by January 31, 2028." },
      { q: "Can I give in January 2028 and claim it on my 2027 return?", a: "No. Gifts count in the year you make them." },
    ],
  },
  {
    slug: "form-8525",
    audience: "donor",
    title: "IRS Form 8525 Explained: Federal Scholarship Tax Credit",
    description: "What Form 8525 is, what you need to fill it out (your SGO and donor number), and how it fits with your 2027 federal return.",
    h1: "IRS Form 8525, explained",
    intro: "Form 8525, Federal Scholarship Tax Credit, is the IRS form you use to claim the credit for gifts to scholarship granting organizations. You file it with your federal return.",
    sections: [
      {
        h: "What you need",
        ul: [
          "The written acknowledgment from each SGO you gave to.",
          "The SGO's name and your donor number from that acknowledgment.",
          "The amount and date of each gift.",
        ],
      },
      {
        h: "How it fits with your return",
        p: ["The credit from Form 8525 flows to your Form 1040 and lowers your federal income tax dollar for dollar, up to $1,700 per person, as long as you owe at least that much. The credit cannot be refunded, but any unused amount can be carried forward for up to five years. Married couples filing jointly can each claim up to $1,700. Most tax software handles the form once you enter the SGO and donor number."],
      },
      {
        h: "If you gave to more than one SGO",
        p: ["Your total credit is still capped at $1,700 per person. List each SGO and donor number as the form asks."],
      },
    ],
    faqs: [
      { q: "Where do I find my donor number?", a: "On the acknowledgment the SGO sends after your gift. Neighborhood Learning Fund sends it by January 31 of the next year." },
    ],
  },
  {
    slug: "tax-credit-vs-charitable-deduction",
    audience: "donor",
    title: "Tax Credit vs. Charitable Deduction: Why $1,700 Can Cost $0",
    description: "A deduction saves you a fraction of a gift. The scholarship tax credit gives back every dollar, up to $1,700. Side-by-side examples.",
    h1: "Tax credit vs. charitable deduction",
    intro: "Most charitable gifts are deductions: they lower your taxable income, so they save you a fraction of the gift. The scholarship tax credit is different. It comes straight off your tax bill, dollar for dollar, as long as you owe at least that much in federal income tax.",
    sections: [
      {
        h: "Side by side, for a $1,700 gift",
        ul: [
          "As a deduction in the 24% tax bracket: saves about $408, so the gift costs you about $1,292. And only if you itemize.",
          "As the scholarship tax credit: saves $1,700, so the gift costs you $0, if you owe at least $1,700 in federal income tax. No itemizing needed.",
        ],
      },
      {
        h: "No double counting",
        p: ["You generally cannot take a charitable deduction for the part of a gift that you claim as a credit. If you give more than $1,700, the part above the credit may be deductible like any other gift. Ask your tax preparer."],
      },
      {
        h: "Who benefits most",
        p: ["People who take the standard deduction, which is most taxpayers. A normal gift gives them no tax benefit at all. This credit gives them the full amount back."],
      },
    ],
  },
  {
    slug: "give-from-another-state",
    audience: "donor",
    title: "Live Outside New York? You Can Still Claim the $1,700 Credit",
    description: "The federal scholarship tax credit isn't limited to New Yorkers. Any US taxpayer can give to a New York SGO, including if your own state didn't opt in.",
    h1: "Giving from outside New York",
    intro: "You do not have to live in New York to fund tutoring for New York City kids and claim the federal scholarship tax credit.",
    sections: [
      {
        h: "The rule",
        p: ["The credit is federal. Any individual taxpayer can give to an SGO on any participating state's list. Students who receive the scholarships must live in the SGO's state, but donors can live anywhere in the country."],
      },
      {
        h: "If your state did not opt in",
        p: ["Some states have not opted in. Their residents can still claim the credit by giving to an SGO in a state that did, like New York. Otherwise, that $1,700 simply goes to the federal government."],
      },
      {
        h: "Who this is for",
        ul: [
          "Graduates of NYC public schools who live somewhere else now.",
          "Family members of NYC kids anywhere in the country.",
        ],
      },
    ],
  },
  {
    slug: "choosing-a-scholarship-granting-organization-new-york",
    audience: "donor",
    title: "How to Choose a Scholarship Granting Organization in New York",
    description: "Many New York SGOs will compete for your $1,700. Six questions to ask: who they serve, what they fund, and how much reaches students.",
    h1: "How to choose a New York scholarship granting organization",
    intro: "Every approved SGO gives you the same $1,700 credit. What differs is where your money goes. These six questions help you pick.",
    sections: [
      {
        h: "Six questions to ask",
        ol: [
          "Is it on New York's approved list and the IRS SGO list? If not, your gift does not qualify.",
          "What do its scholarships pay for: private school tuition, tutoring, special-needs services, or a mix?",
          "Which students does it serve: public, charter, private or religious schools? Which part of the state?",
          "How much reaches students? The law requires at least 90% of income to go to scholarships.",
          "How are awards decided? Look for published, objective criteria. Donors cannot pick individual students.",
          "Does it file publicly? Look for IRS Form 990 and, in New York, the Attorney General's CHAR500.",
        ],
      },
      {
        h: "Where Neighborhood Learning Fund fits",
        p: ["We fund only tutoring, only for New York City students, with public school students first. Our largest scholarship equals the $1,700 credit, so one full gift funds ~1 student's year of tutoring. [How we're run](/about)."],
      },
    ],
  },
  {
    slug: "payroll-giving-scholarship-tax-credit",
    audience: "donor",
    title: "Payroll Giving for the Federal Scholarship Tax Credit",
    description: "Employers can offer after-tax payroll deductions of up to $1,700 a year to any SGO. How it works for employees and HR, per Treasury's employer FAQ.",
    h1: "Payroll giving for the scholarship tax credit",
    intro: "Treasury's employer guidance lets employers help employees give to scholarship organizations through after-tax payroll deductions, starting January 1, 2027.",
    sections: [
      {
        h: "For employees",
        ul: [
          "Choose an SGO and an amount up to $1,700 a year, as one gift or spread over paychecks.",
          "You still claim the credit yourself on Form 8525, with the donor number the SGO sends.",
          "You can adjust your Form W-4 withholding to account for the credit.",
        ],
      },
      {
        h: "For employers and HR",
        ul: [
          "Facilitating payroll gifts is voluntary. Set up an after-tax deduction and a remittance schedule with your payroll provider.",
          "Get each employee's authorization, and cap each employee at $1,700 a year.",
          "Employer matching gifts are allowed but do not increase the employee's credit.",
        ],
      },
      {
        h: "Adding Neighborhood Learning Fund",
        p: ["Email us and we will send remittance instructions and a one-page explainer for your team: hello@neighborhoodlearningfund.org."],
      },
    ],
  },
  {
    slug: "free-tutoring-nyc",
    audience: "family",
    title: "Free Tutoring for NYC Public School Students: 2027 Scholarships",
    description: "NYC K–12 students can get tutoring scholarships of up to $1,700 a year, paid straight to the tutor. Who qualifies, how to apply, and when.",
    h1: "Free tutoring for NYC public school students",
    intro: "Neighborhood Learning Fund pays for tutoring for New York City kids, up to $1,700 per student per year. We pay the tutor directly, so your family never pays up front.",
    sections: [
      { h: "Who can apply", ul: familyBasics },
      {
        h: "What it pays for",
        p: ["Reading and math help, homework help, writing, science, test preparation and special-needs support, from approved tutoring providers. Sessions happen at a tutoring center, school, library or community space."],
      },
      {
        h: "When",
        ol: [
          "Now: join the interest list on our [families page](/families).",
          "Spring 2027: apply and pick an [approved provider](/tutors).",
          "August 2027 (planned): first awards go out. Tutoring is planned to start in September.",
          "During the school year: more students are funded from the waitlist as gifts come in.",
        ],
      },
      {
        h: "How awards are decided",
        p: ["Federal law puts last year's recipients and their brothers and sisters first. After that: public school students first, then lowest household income compared with the limit. Exact ties go to a random draw. Donations never affect who gets a scholarship."],
      },
      {
        h: "By borough",
        ul: [
          "[Manhattan](/guides/free-tutoring-manhattan)",
          "[Brooklyn](/guides/free-tutoring-brooklyn)",
          "[Queens](/guides/free-tutoring-queens)",
          "[The Bronx](/guides/free-tutoring-bronx)",
          "[Staten Island](/guides/free-tutoring-staten-island)",
        ],
      },
    ],
    faqs: [
      { q: "Do I have to donate to get a scholarship?", a: "No. Families never pay or give anything." },
      { q: "Can private school students apply?", a: "Yes. Public and charter school students come first, but other students can apply." },
    ],
  },
  boroughGuide(
    "free-tutoring-manhattan",
    "Manhattan",
    "Manhattan families can get tutoring scholarships of up to $1,700 a year for kindergarten through grade 12, paid straight to an approved tutor near home or school.",
    ["Lower East Side", "Chinatown", "the East Village", "Chelsea", "Midtown", "the Upper East Side", "the Upper West Side", "Harlem", "East Harlem", "Washington Heights", "Inwood"],
    [
      "Manhattan has the most tutoring centers in the city, so you can often find one near school as well as near home.",
      "Ask your parent coordinator whether your school's after-school program is an approved provider.",
      "We can help in Spanish and Chinese. Say so on the interest form.",
    ],
  ),
  boroughGuide(
    "free-tutoring-brooklyn",
    "Brooklyn",
    "Brooklyn families can get tutoring scholarships of up to $1,700 a year for kindergarten through grade 12, paid straight to an approved tutor in the borough.",
    ["Bedford-Stuyvesant", "Bushwick", "Brownsville", "East New York", "Crown Heights", "Flatbush", "Canarsie", "Sunset Park", "Bay Ridge", "Bensonhurst", "Coney Island", "Williamsburg", "Park Slope", "Fort Greene"],
    [
      "Brooklyn is the largest borough by students, and families in Brownsville, East New York and Bushwick are a priority for our outreach.",
      "Many community organizations run after-school academic programs that can become approved providers.",
      "Help is available in Spanish and Chinese for Sunset Park and Bensonhurst families.",
    ],
  ),
  boroughGuide(
    "free-tutoring-queens",
    "Queens",
    "Queens families can get tutoring scholarships of up to $1,700 a year for kindergarten through grade 12, paid straight to an approved tutor in the borough.",
    ["Flushing", "Jackson Heights", "Corona", "Elmhurst", "Astoria", "Long Island City", "Jamaica", "Queens Village", "Bayside", "Ozone Park", "Far Rockaway", "Ridgewood"],
    [
      "Queens has many family-run tutoring and test-prep centers. Ask yours to apply to become an approved provider if it isn't listed yet.",
      "Help is available in Spanish and Chinese, the two most common home languages after English in Queens schools.",
      "Small-group sessions stretch a scholarship further: about 38 hours at our group rate cap.",
    ],
  ),
  boroughGuide(
    "free-tutoring-bronx",
    "Bronx",
    "Bronx families can get tutoring scholarships of up to $1,700 a year for kindergarten through grade 12, paid straight to an approved tutor in the borough.",
    ["Mott Haven", "Highbridge", "Morrisania", "Fordham", "Kingsbridge", "Riverdale", "Soundview", "Throgs Neck", "Pelham", "Williamsbridge", "Co-op City", "West Farms"],
    [
      "Most Bronx households are under the income limit, so most Bronx public school students can apply.",
      "Help is available in Spanish. Tell us your preferred language on the interest form.",
      "Community organizations and after-school programs in the Bronx can apply to become providers on our [tutors page](/providers).",
    ],
  ),
  boroughGuide(
    "free-tutoring-staten-island",
    "Staten Island",
    "Staten Island families can get tutoring scholarships of up to $1,700 a year for kindergarten through grade 12, paid straight to an approved tutor on the island.",
    ["St. George", "Stapleton", "Port Richmond", "New Springville", "Great Kills", "Tottenville", "Mariners Harbor", "New Dorp"],
    [
      "Staten Island is one school district (District 31), so one parent council covers the whole borough.",
      "If your local tutoring center isn't approved yet, ask it to [apply](/providers/apply).",
      "Sessions must happen outside the home, at a center, school, library or community space.",
    ],
  ),
];

export const en: GuideSet = {
  lang: "en",
  htmlLang: "en",
  indexTitle: "Guides: the $1,700 Scholarship Tax Credit and Free NYC Tutoring",
  indexDescription: "Plain guides to the federal scholarship tax credit for donors, and to free tutoring scholarships for NYC families, borough by borough.",
  indexH1: "Guides",
  indexIntro: "Plain answers about the federal scholarship tax credit and free tutoring for New York City kids.",
  donorHeading: "For donors",
  familyHeading: "For families",
  updated: "Updated December 20, 2026",
  notAdvice: "This guide is general information, not tax advice. Ask your tax preparer about your situation.",
  faqHeading: "Common questions",
  related: "More guides",
  donorCta: { h: "Give up to $1,700. Get it all back.", p: "A full gift funds ~1 NYC student's year of tutoring.", button: "Give" },
  familyCta: { h: "Get tutoring for your child", p: "Join the 2027–28 interest list. It takes two minutes and applying is free.", button: "Join the family list" },
  providersLine: (n, b) => (n > 0 ? `${n} approved tutoring provider${n === 1 ? "" : "s"} in ${b} so far. [See them](/tutors).` : `Our first ${b} providers are being approved now. [Find a tutor](/tutors).`),
  guides,
};
