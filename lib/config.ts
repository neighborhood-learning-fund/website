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
  pitch: "Give up to $1,700 and claim it back as a federal tax credit, if you owe at least that much in tax.",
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

// "applying" = incorporation, 501(c)(3) and NY SGO applications still being filed; donations closed, waitlist open.
// "pending"  = all of those applications submitted; waiting on IRS and New York; donations closed, waitlist open.
// "approved" = on New York's published list; donations open.
export type OrgStatus = "applying" | "pending" | "approved";

// SWITCH BACK: change "applying" to "pending" once the 501(c)(3) (Form 1023) and NY SGO applications are submitted.
const BASE_STATUS: OrgStatus = "applying";

export function orgStatus(): OrgStatus {
  return process.env.NEXT_PUBLIC_ORG_STATUS === "approved" ? "approved" : BASE_STATUS;
}

// Public wording for each status, used in the banner, footer, About and Donate pages.
export function statusText() {
  const s = orgStatus();
  return {
    listLine:
      s === "approved"
        ? "We're on New York's 2027 list of approved scholarship granting organizations."
        : s === "pending"
          ? "We have applied to join New York's 2027 list of approved scholarship granting organizations."
          : "We're applying to join New York's 2027 list of approved scholarship granting organizations.",
    corp:
      s === "applying"
        ? "is being organized as an independent New York not-for-profit corporation"
        : "is an independent New York not-for-profit corporation",
    exempt: s === "approved" ? "recognized by the IRS" : s === "pending" ? "applied for" : "application in progress",
    aboutExempt: s === "approved" ? "recognized by the IRS" : s === "pending" ? "application filed" : "applying",
    aboutList: s === "approved" ? "approved for 2027" : s === "pending" ? "application filed for 2027" : "applying for 2027",
  };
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
