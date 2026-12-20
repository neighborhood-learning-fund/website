import { unsubscribeValid } from "@/lib/email/outbox";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

async function unsubscribe(email: string, token: string) {
  if (!email || !unsubscribeValid(email, token)) return false;
  await supabaseAdmin().from("waitlist").update({ unsubscribed_at: new Date().toISOString() }).eq("email", email.trim().toLowerCase()).is("unsubscribed_at", null);
  await supabaseAdmin().from("email_outbox").update({ status: "cancelled" }).eq("to_email", email.trim().toLowerCase()).eq("status", "queued").in("template", ["launch_announcement", "waitlist_confirm"]);
  return true;
}

// Mail apps' one-click button (body "List-Unsubscribe=One-Click", RFC 8058) and the button on /unsubscribe.
export async function POST(req: Request) {
  const url = new URL(req.url);
  let e = url.searchParams.get("e") || "", t = url.searchParams.get("t") || "";
  let oneClick = false;
  const f = await req.formData().catch(() => null);
  if (f) {
    oneClick = f.get("List-Unsubscribe") === "One-Click";
    e = String(f.get("e") || e);
    t = String(f.get("t") || t);
  }
  const ok = await unsubscribe(e, t);
  if (oneClick) return new Response(ok ? "Unsubscribed" : "Invalid link", { status: ok ? 200 : 400 });
  return Response.redirect(new URL(`/unsubscribe?done=${ok ? 1 : 0}`, req.url), 303);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  return Response.redirect(new URL(`/unsubscribe?${url.searchParams.toString()}`, req.url), 303);
}
