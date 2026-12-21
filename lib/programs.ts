// Shared lists used by the provider directory and the application forms.
// Safe to import in client components (no server code here).

export const BOROUGHS = ["Bronx", "Brooklyn", "Manhattan", "Queens", "Staten Island"] as const;
export const SUBJECTS = ["Math", "Reading", "Writing", "Science", "Test prep", "Homework help", "Special needs support"] as const;
export const GRADE_BANDS = ["K–2", "3–5", "6–8", "9–12"] as const;
// Single grades, kindergarten through 12, for every form that asks a child's grade (one value per child).
export const GRADES = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const;
export const gradeLabel = (g: string) => (g === "K" ? "Kindergarten" : `Grade ${g}`);
// Most common home languages in NYC public schools, then "Other".
export const LANGUAGES = ["English", "Spanish", "Chinese (Mandarin)", "Chinese (Cantonese)", "Bengali", "Russian", "Arabic", "Haitian Creole", "Urdu", "French", "Korean", "Polish", "Yiddish", "Other"] as const;
// Kinds of help families can ask for on the interest list.
export const HELP_TYPES = ["Reading", "Math", "Writing", "Science", "Homework help", "Test readiness", "Special needs support"] as const;
export const FORMATS = ["One-on-one", "Small group"] as const;
export const ONLINE = "Online";
// Formats a provider can offer; "Online" only once the online tutoring switch is on.
export const formatsFor = (online: boolean): string[] => (online ? [...FORMATS, ONLINE] : [...FORMATS]);
export const isOnline = (p: { formats: string[] }) => p.formats.includes(ONLINE);

// Board-set rate caps for 2027. Keep in sync with the provider standards doc and the providers table checks.
export const RATE_CAPS = { oneOnOne: 90, groupPerStudent: 45 } as const;

// Household income bands shown to families. The ceiling is 300% of area median income;
// exact limits are checked during verification, not on the website.
export const INCOME_BANDS = [
  "Under $50,000",
  "$50,000 – $100,000",
  "$100,000 – $150,000",
  "$150,000 – $250,000",
  "Over $250,000",
] as const;

export type Provider = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  borough: string;
  neighborhood: string | null;
  address: string | null;
  website: string | null;
  phone: string | null;
  subjects: string[];
  grades: string[];
  formats: string[];
  languages: string | null;
  accepting_students: boolean;
};
