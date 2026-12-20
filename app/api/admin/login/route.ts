import { cookies } from "next/headers";
import { ADMIN_COOKIE, keyMatches, makeSession, sessionCookieOptions } from "@/lib/admin";
import { audit } from "@/lib/audit";

export const runtime = "nodejs";

const safeNext = (v: string) => (v.startsWith("/admin") && !v.startsWith("//") ? v : "/admin");

export async function POST(req: Request) {
  const form = await req.formData();
  const key = String(form.get("key") || "");
  const name = String(form.get("name") || "").trim().slice(0, 60) || "staff";
  const next = safeNext(String(form.get("next") || "/admin"));
  if (!keyMatches(key)) {
    await new Promise((r) => setTimeout(r, 600));   // slow down guessing
    const back = next === "/admin/ab" ? "/admin/ab?wrong=1" : `/admin/login?wrong=1&next=${encodeURIComponent(next)}`;
    return Response.redirect(new URL(back, req.url), 303);
  }
  (await cookies()).set(ADMIN_COOKIE, makeSession(name), sessionCookieOptions);
  await audit(name, "signed_in", "staff", null);
  return Response.redirect(new URL(next, req.url), 303);
}
