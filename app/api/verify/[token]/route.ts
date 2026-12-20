import { randomBytes } from "crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { appForToken } from "@/lib/verification";
import { alertStaff, deliverSoon, queueEmail } from "@/lib/email/outbox";
import * as T from "@/lib/email/templates";
import { appRef } from "@/lib/notify";

export const runtime = "nodejs";

const BUCKET = "verification-docs";
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 12;
const TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/heic", "image/heif"]);

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const app = await appForToken((await params).token);
  if (!app) return fail("This upload link has expired or isn't valid. Reply to our email for a new one.", 404);
  const b = await req.json().catch(() => null);
  if (!b) return fail("Invalid request.");
  const db = supabaseAdmin();
  const folder = `app-${app.id}`;

  if (b.action === "start") {
    const type = String(b.type || "");
    const size = Number(b.size);
    if (!TYPES.has(type)) return fail("Please upload a PDF, JPG, PNG or HEIC file.");
    if (!(size > 0 && size <= MAX_BYTES)) return fail("Each file must be 10 MB or smaller.");
    const { count } = await db.from("verification_documents").select("id", { count: "exact", head: true }).eq("application_id", app.id);
    if ((count ?? 0) >= MAX_FILES) return fail(`You can upload up to ${MAX_FILES} files. Reply to our email if you need to send more.`);
    const ext = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/heic": "heic", "image/heif": "heif" }[type];
    const path = `${folder}/${Date.now()}-${randomBytes(8).toString("hex")}.${ext}`;
    const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data) return fail("Upload couldn't start. Please try again.", 500);
    return Response.json({ path, url: data.signedUrl });
  }

  if (b.action === "finish") {
    const path = String(b.path || "");
    if (!path.startsWith(`${folder}/`) || path.includes("..")) return fail("Invalid file.");
    const fileName = path.slice(folder.length + 1);
    const { data: listed } = await db.storage.from(BUCKET).list(folder, { search: fileName, limit: 1 });
    const obj = listed?.find((o) => o.name === fileName);
    if (!obj) return fail("We couldn't find that upload. Please try again.");
    const size = Number((obj.metadata as any)?.size ?? b.size ?? 0);
    const contentType = String((obj.metadata as any)?.mimetype ?? b.type ?? "application/octet-stream");
    if (size > MAX_BYTES || !TYPES.has(contentType)) {
      await db.storage.from(BUCKET).remove([path]);
      return fail("That file type or size isn't allowed.");
    }
    const name = String(b.name || "document").replace(/[^\w.\- ()]/g, "_").slice(0, 120);
    const { error } = await db.from("verification_documents").upsert(
      { application_id: app.id, storage_path: path, original_name: name, content_type: contentType, size_bytes: size },
      { onConflict: "storage_path", ignoreDuplicates: true }
    );
    if (error) return fail("Saved the file but couldn't record it. Please try again.", 500);
    return Response.json({ ok: true });
  }

  if (b.action === "done") {
    const { count } = await db.from("verification_documents").select("id", { count: "exact", head: true }).eq("application_id", app.id);
    if (!count) return fail("Upload at least one document first.");
    await db.from("family_applications").update({
      documents_received_at: new Date().toISOString(),
      status: ["submitted", "verification_requested", "verifying"].includes(app.status) ? "documents_received" : app.status,
    }).eq("id", app.id);
    await queueEmail({ to: app.email, template: "verification_received", email: T.verificationReceived({ name: app.parent_name, count, reference: appRef(app.id) }), dedupeKey: `docs-received:${app.id}:${count}`, related: { table: "family_applications", id: app.id } });
    await alertStaff(`Documents uploaded for ${appRef(app.id)}`, [["Files", String(count)]], `/admin/applications/${app.id}`, `alert:docs:${app.id}:${count}`);
    deliverSoon();
    return Response.json({ ok: true, count });
  }

  return fail("Unknown action.");
}
