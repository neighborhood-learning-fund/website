import { sendQueued } from "@/lib/email/outbox";

export const runtime = "nodejs";
export const maxDuration = 60;

// Daily retry for anything the instant send missed. Vercel calls this with
// "Authorization: Bearer <CRON_SECRET>" (set CRON_SECRET in Vercel).
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  let total = { sent: 0, failed: 0 } as { sent: number; failed: number; skipped?: string };
  for (let i = 0; i < 8; i++) {
    const r = await sendQueued(25);
    total = { sent: total.sent + r.sent, failed: total.failed + r.failed, skipped: r.skipped };
    if (r.skipped || r.sent + r.failed < 25) break;
  }
  return Response.json(total);
}
