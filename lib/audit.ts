import { supabaseAdmin } from "./supabase";

// Records who did what. Failures are logged but never block the action itself.
export async function audit(actor: string, action: string, entity: string, entityId: number | null, details?: Record<string, unknown>) {
  const { error } = await supabaseAdmin().from("audit_log").insert({
    actor, action, entity, entity_id: entityId, details: details ?? null,
  });
  if (error) console.error("audit_log insert failed", action, entity, entityId, error.message);
}
