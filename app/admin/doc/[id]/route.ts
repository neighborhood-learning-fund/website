import { staffName } from "@/lib/admin";
import { audit } from "@/lib/audit";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

// Opens one income document with a link that expires in 60 seconds. Every view is logged.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const staff = await staffName();
  if (!staff) return Response.redirect(new URL("/admin/login", req.url), 303);
  const id = Number((await params).id);
  const db = supabaseAdmin();
  const { data: doc } = await db.from("verification_documents").select("id, application_id, storage_path, original_name").eq("id", id).maybeSingle();
  if (!doc) return new Response("Not found", { status: 404 });
  const { data, error } = await db.storage.from("verification-docs").createSignedUrl(doc.storage_path, 60, { download: doc.original_name });
  if (error || !data) return new Response("Could not open the file", { status: 500 });
  await audit(staff, "viewed_document", "family_applications", doc.application_id, { document_id: doc.id });
  return Response.redirect(data.signedUrl, 303);
}
