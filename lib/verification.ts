import { supabaseAdmin } from "./supabase";
import { hashToken } from "./security";

// Finds the application for a family's private upload link. Null if the link is wrong or expired.
export async function appForToken(token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const { data } = await supabaseAdmin()
    .from("family_applications")
    .select("id, parent_name, email, status, students, verification_expires_at")
    .eq("verification_token_hash", hashToken(token))
    .maybeSingle();
  if (!data || !data.verification_expires_at || new Date(data.verification_expires_at) < new Date()) return null;
  if (["awarded", "withdrawn", "declined", "ineligible"].includes(data.status)) return null;
  return data;
}

