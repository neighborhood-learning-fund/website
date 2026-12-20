import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sameString, sign, verifySignature } from "./security";

export const ADMIN_COOKIE = "nlf_admin";
const SESSION_DAYS = 7;

// Staff sign in with their name and the shared ADMIN_KEY (set only in Vercel).
// The cookie holds a signed session: the name (for the audit log) and an expiry.
// Changing ADMIN_KEY in Vercel signs everyone out.

function adminKey(): string | null {
  const key = process.env.ADMIN_KEY;
  return key && key.length >= 16 ? key : null;
}

export function keyMatches(candidate: string): boolean {
  const key = adminKey();
  return !!key && !!candidate && sameString(candidate, key);
}

export function makeSession(name: string): string {
  const key = adminKey();
  if (!key) throw new Error("ADMIN_KEY not set");
  const payload = Buffer.from(JSON.stringify({ n: name.slice(0, 60), e: Date.now() + SESSION_DAYS * 864e5 })).toString("base64url");
  return `v1.${payload}.${sign("staff-session", payload, key)}`;
}

export const sessionCookieOptions = {
  httpOnly: true, secure: true, sameSite: "strict" as const, path: "/", maxAge: SESSION_DAYS * 86400,
};

function readSession(value: string | undefined): string | null {
  const key = adminKey();
  if (!key || !value) return null;
  const [v, payload, sig] = value.split(".");
  if (v !== "v1" || !payload || !sig || !verifySignature("staff-session", payload, sig, key)) return null;
  try {
    const { n, e } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof n !== "string" || typeof e !== "number" || e < Date.now()) return null;
    return n || "staff";
  } catch {
    return null;
  }
}

// Name of the signed-in staff member, or null.
export async function staffName(): Promise<string | null> {
  return readSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

// Kept for /admin/ab and older routes.
export async function isAdmin(candidate?: string | null): Promise<boolean> {
  if (candidate && keyMatches(candidate)) return true;
  return (await staffName()) !== null;
}

// For staff pages: send to the sign-in page if not signed in.
export async function requireStaff(from = "/admin"): Promise<string> {
  const name = await staffName();
  if (!name) redirect(`/admin/login?next=${encodeURIComponent(from)}`);
  return name;
}

// For server actions: never redirect silently, refuse.
export async function staffOrThrow(): Promise<string> {
  const name = await staffName();
  if (!name) throw new Error("Not signed in");
  return name;
}
