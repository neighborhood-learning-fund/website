import { cookies } from "next/headers";
import { timingSafeEqual } from "crypto";

export const ADMIN_COOKIE = "nlf_admin";

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// The admin key lives only in the ADMIN_KEY environment variable in Vercel.
export async function isAdmin(candidate?: string | null): Promise<boolean> {
  const key = process.env.ADMIN_KEY;
  if (!key || key.length < 16) return false;
  if (candidate && same(candidate, key)) return true;
  const c = (await cookies()).get(ADMIN_COOKIE)?.value;
  return !!c && same(c, key);
}
