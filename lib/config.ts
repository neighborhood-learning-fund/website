// Organization details. Fill these in once the Department of State and IRS filings are done.
export const org = {
  name: "Neighborhood Learning Fund",
  legalName: "Neighborhood Learning Fund, Inc.",
  tagline: "Tutoring scholarships for NYC public school students, funded by neighbors.",
  ein: process.env.NEXT_PUBLIC_ORG_EIN || "pending",
  email: process.env.NEXT_PUBLIC_ORG_EMAIL || "hello@neighborhoodlearningfund.org",
  address: process.env.NEXT_PUBLIC_ORG_ADDRESS || "[Mailing address], New York, NY",
  // Homepage headline. The homepage, link previews (iMessage, social) and page metadata all read these,
  // so change them here and everything updates together.
  headlineLead: "Turn your tax bill",
  headlineHighlight: "into tutoring for NYC kids.",
  pitch: "Give up to $1,700 and claim it back dollar for dollar as a federal tax credit.",
  creditCap: 1700,
  awardCap: 1700,
};

// Social profiles shown in the footer. Leave a url empty until the account exists.
export const socials: { name: string; url: string }[] = [
  { name: "LinkedIn", url: "https://www.linkedin.com/company/neighborhood-learning-fund" },
  { name: "Facebook", url: "https://www.facebook.com/neighborhoodlearningfund" },
  { name: "Instagram", url: "https://www.instagram.com/neighborhoodlearningfund" },
  { name: "YouTube", url: "https://www.youtube.com/@NeighborhoodLearningFund" },
  { name: "X", url: "https://x.com/NbhdLearnFund" },
];

// "pending"  = applied to New York's 2027 SGO list; donations closed, waitlist open.
// "approved" = on New York's published list; donations open.
export type OrgStatus = "pending" | "approved";

export function orgStatus(): OrgStatus {
  return process.env.NEXT_PUBLIC_ORG_STATUS === "approved" ? "approved" : "pending";
}

export function donationsOpen(): boolean {
  return orgStatus() === "approved" && process.env.DONATIONS_OPEN === "true";
}

// Online tutoring switch. Off until the IRS's final 25F rules say online tutoring counts.
// To turn on: set ONLINE_TUTORING_ALLOWED=true in Vercel and redeploy. Website forms, the provider directory
// and the family application all adjust; also swap in the "online" clauses from the provider program doc.
export function onlineTutoringAllowed(): boolean {
  return process.env.ONLINE_TUTORING_ALLOWED === "true";
}

// Family applications (with provider choice) open in spring 2027: set FAMILY_APPLICATIONS_OPEN=true in Vercel.
// Until then /families/apply shows the interest list instead.
export function familyApplicationsOpen(): boolean {
  return process.env.FAMILY_APPLICATIONS_OPEN === "true";
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

// Required on written solicitations in New York (Executive Law §174-b).
export const nyDisclosure =
  "A copy of our latest annual report may be obtained from us or from the Office of the Attorney General, Charities Bureau, 28 Liberty Street, New York, NY 10005.";
