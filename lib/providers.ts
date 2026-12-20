import { supabaseAdmin } from "./supabase";
import type { Provider } from "./programs";

const COLUMNS =
  "id, slug, name, description, borough, neighborhood, address, website, phone, subjects, grades, formats, languages, accepting_students";

// Sample providers for local previews only (never in production): DEMO_PROVIDERS=true npm run dev
const DEMO: Provider[] = [
  { id: 1, slug: "demo-bronx", name: "Sample Learning Center", description: "One-on-one reading and math for K–8 with certified teachers.", borough: "Bronx", neighborhood: "Fordham", address: "Sample address", website: null, phone: null, subjects: ["Reading", "Math"], grades: ["K–2", "3–5", "6–8"], formats: ["One-on-one", "Small group"], languages: "English, Spanish", accepting_students: true },
  { id: 2, slug: "demo-brooklyn", name: "Sample Math Studio", description: "Small-group math from arithmetic through algebra.", borough: "Brooklyn", neighborhood: "Bed-Stuy", address: "Sample address", website: null, phone: null, subjects: ["Math", "Test prep"], grades: ["3–5", "6–8", "9–12"], formats: ["Small group"], languages: "English", accepting_students: true },
  { id: 3, slug: "demo-queens", name: "Sample Tutoring Co-op", description: "Writing and science tutoring at the library.", borough: "Queens", neighborhood: "Jamaica", address: "Sample address", website: null, phone: null, subjects: ["Writing", "Science", "Homework help"], grades: ["6–8", "9–12"], formats: ["One-on-one", "Online"], languages: "English, Bengali", accepting_students: true },
];

export async function listApprovedProviders(): Promise<Provider[]> {
  if (process.env.NODE_ENV !== "production" && process.env.DEMO_PROVIDERS === "true") return DEMO;
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const { data, error } = await supabaseAdmin()
    .from("providers")
    .select(COLUMNS)
    .eq("approved", true)
    .order("borough")
    .order("name");
  if (error || !data) return [];
  return data as Provider[];
}

export async function approvedProviderIds(): Promise<Set<number>> {
  return new Set((await listApprovedProviders()).filter((p) => p.accepting_students).map((p) => p.id));
}
