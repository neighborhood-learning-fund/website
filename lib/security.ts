import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

// Server-only helpers for tokens and signatures.

export function sameString(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// Random URL-safe token (for family upload links and provider portal links).
// Only the SHA-256 hash is stored, so a database leak does not expose working links.
export function newToken(bytes = 24): { token: string; hash: string } {
  const token = randomBytes(bytes).toString("base64url");
  return { token, hash: hashToken(token) };
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Secret for signed links (unsubscribe) and staff sessions.
// Uses SIGNING_SECRET if set; otherwise derives one from the Supabase service role key,
// which already never leaves the server.
function signingSecret(): string {
  const s = process.env.SIGNING_SECRET;
  if (s && s.length >= 32) return s;
  const fallback = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!fallback) throw new Error("Set SIGNING_SECRET (32+ characters) or SUPABASE_SERVICE_ROLE_KEY");
  return createHmac("sha256", fallback).update("nlf-signing-v1").digest("hex");
}

export function sign(purpose: string, value: string, extraSecret = ""): string {
  return createHmac("sha256", signingSecret() + extraSecret).update(`${purpose}:${value}`).digest("base64url");
}

export function verifySignature(purpose: string, value: string, sig: string, extraSecret = ""): boolean {
  if (!sig) return false;
  return sameString(sign(purpose, value, extraSecret), sig);
}
