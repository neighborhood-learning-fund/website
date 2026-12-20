import { supabaseAdmin } from "./supabase";

// The current homepage experiment. Change the name for each new test so stats start fresh.
export const EXPERIMENT = "home-scroll";
export const VARIANT_COOKIE = "nlf_ab_home";
export const VISITOR_COOKIE = "nlf_vid";
export type Variant = "A" | "B";
export type Mode = "test" | Variant;

let cached: { mode: Mode; at: number } | null = null;

// "test" splits visitors 50/50. "A" or "B" shows everyone that version.
export async function getMode(): Promise<Mode> {
  if (cached && Date.now() - cached.at < 30_000) return cached.mode;
  try {
    const { data } = await supabaseAdmin().from("site_settings").select("value").eq("key", "home_scroll_mode").maybeSingle();
    const v = data?.value;
    const mode: Mode = v === "A" || v === "B" ? v : "test";
    cached = { mode, at: Date.now() };
    return mode;
  } catch {
    return "A";
  }
}

export async function setMode(mode: Mode) {
  await supabaseAdmin().from("site_settings").upsert({ key: "home_scroll_mode", value: mode, updated_at: new Date().toISOString() });
  cached = { mode, at: Date.now() };
}

function readCookie(header: string | null, name: string): string | null {
  const m = (header || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function visitorFrom(req: Request) {
  const cookie = req.headers.get("cookie");
  const v = readCookie(cookie, VARIANT_COOKIE);
  const id = readCookie(cookie, VISITOR_COOKIE);
  return {
    variant: v === "A" || v === "B" ? (v as Variant) : null,
    visitorId: id && /^[a-z0-9-]{8,40}$/i.test(id) ? id : null,
  };
}

export function deviceOf(req: Request): string {
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|slurp|preview/i.test(ua)) return "bot";
  return /Mobi|Android|iPhone|iPad/i.test(ua) ? "mobile" : "desktop";
}

export async function logEvent(req: Request, event: string, detail: string | null) {
  const { variant, visitorId } = visitorFrom(req);
  const device = deviceOf(req);
  if (!variant || !visitorId || device === "bot") return;
  const mode = await getMode();
  await supabaseAdmin().from("ab_events").insert({
    experiment: EXPERIMENT, variant, mode, visitor_id: visitorId, event,
    detail: detail ? detail.slice(0, 40) : null, device,
  });
}

// Called by form endpoints after a successful submission. Never throws.
export async function logSignup(req: Request, kind: string) {
  try { await logEvent(req, "signup", kind); } catch {}
}
