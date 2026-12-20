import { cookies } from "next/headers";
import { ADMIN_COOKIE, isAdmin } from "@/lib/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const form = await req.formData();
  const key = String(form.get("key") || "");
  if (!(await isAdmin(key))) return Response.redirect(new URL("/admin/ab?wrong=1", req.url), 303);
  (await cookies()).set(ADMIN_COOKIE, key, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return Response.redirect(new URL("/admin/ab", req.url), 303);
}
