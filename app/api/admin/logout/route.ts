import { cookies } from "next/headers";
import { ADMIN_COOKIE } from "@/lib/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  (await cookies()).delete(ADMIN_COOKIE);
  return Response.redirect(new URL("/admin/login", req.url), 303);
}
