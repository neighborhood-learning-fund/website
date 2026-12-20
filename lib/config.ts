// Organization details. Fill these in once the Department of State and IRS filings are done.
export const org = {
  name: "Neighborhood Learning Fund",
  legalName: "Neighborhood Learning Fund of New York, Inc.",
  tagline: "Tutoring scholarships for New York public school students, funded by neighbors.",
  ein: process.env.NEXT_PUBLIC_ORG_EIN || "[EIN pending]",
  email: process.env.NEXT_PUBLIC_ORG_EMAIL || "hello@neighborhoodlearningfund.org",
  address: process.env.NEXT_PUBLIC_ORG_ADDRESS || "[Mailing address], New York, NY",
  creditCap: 1700,
  awardCap: 2000,
};

// "pending"  = applied to New York's 2027 SGO list; donations closed, waitlist open.
// "approved" = on New York's published list; donations open.
export type OrgStatus = "pending" | "approved";

export function orgStatus(): OrgStatus {
  return process.env.NEXT_PUBLIC_ORG_STATUS === "approved" ? "approved" : "pending";
}

export function donationsOpen(): boolean {
  return orgStatus() === "approved" && process.env.DONATIONS_OPEN === "true";
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

// Required on written solicitations in New York (Executive Law §174-b).
export const nyDisclosure =
  "A copy of our latest annual report may be obtained from us or from the Office of the Attorney General, Charities Bureau, 28 Liberty Street, New York, NY 10005.";
