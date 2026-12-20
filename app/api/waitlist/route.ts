import { logSignup } from "@/lib/ab";
import { onWaitlist } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

// Donor waitlist while the organization awaits approval.
// Register with the NY Charities Bureau (CHAR410) before promoting this page.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const email = String(b?.email || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  const { error } = await supabaseAdmin().from("waitlist").upsert({ email, unsubscribed_at: null }, { onConflict: "email" });
  if (error) return Response.json({ error: "Could not save. Please try again." }, { status: 500 });
  await logSignup(req, "donor_waitlist");
  await onWaitlist(email);
  return Response.json({ ok: true });
}
