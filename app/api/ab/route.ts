import { cookies } from "next/headers";
import { getMode, logEvent, VARIANT_COOKIE, VISITOR_COOKIE, type Variant } from "@/lib/ab";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const YEAR = 60 * 60 * 24 * 365;
const EVENTS = new Set(["view", "section", "end", "cta", "time"]);

// Assigns (or reads) this visitor's version.
export async function GET() {
  const jar = await cookies();
  const mode = await getMode();
  const existing = jar.get(VARIANT_COOKIE)?.value;
  let variant: Variant;
  if (mode === "A" || mode === "B") variant = mode;
  else variant = existing === "A" || existing === "B" ? existing : Math.random() < 0.5 ? "A" : "B";
  const opts = { maxAge: YEAR, sameSite: "lax" as const, secure: true, path: "/" };
  jar.set(VARIANT_COOKIE, variant, opts);
  if (!jar.get(VISITOR_COOKIE)) jar.set(VISITOR_COOKIE, crypto.randomUUID(), opts);
  return Response.json({ variant, mode }, { headers: { "Cache-Control": "no-store" } });
}

// Records one interaction. Anonymous: a random visitor id, never names or emails.
export async function POST(req: Request) {
  const text = await req.text().catch(() => "");
  let b: { event?: unknown; detail?: unknown } = {};
  try { b = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
  const event = String(b.event || "");
  if (!EVENTS.has(event)) return new Response(null, { status: 400 });
  const detail = b.detail == null ? null : String(b.detail).replace(/[^a-z0-9_-]/gi, "").slice(0, 40);
  try { await logEvent(req, event, detail); } catch {}
  return new Response(null, { status: 204 });
}
