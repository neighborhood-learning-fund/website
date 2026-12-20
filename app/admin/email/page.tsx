import { requireStaff } from "@/lib/admin";
import { AdminShell, Empty, Pill, label, readFlash, toneFor } from "@/components/admin/AdminShell";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime } from "@/lib/format";
import { fromAddress, sendingStatus, staffInbox } from "@/lib/email/outbox";
import { outboxAction, sendQueuedNow } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Email", robots: { index: false, follow: false } };

const STATUSES = ["queued", "sent", "failed", "cancelled"];

export default async function Email({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const staff = await requireStaff("/admin/email");
  const flash = await readFlash(searchParams);
  const status = STATUSES.includes(String(flash.params.status)) ? String(flash.params.status) : null;
  const view = Number(flash.params.view) || null;
  let q = supabaseAdmin().from("email_outbox").select("id, created_at, sent_at, to_email, template, subject, status, attempts, last_error").order("created_at", { ascending: false }).limit(200);
  if (status) q = q.eq("status", status);
  const { data: rows } = await q;
  const { data: preview } = view ? await supabaseAdmin().from("email_outbox").select("id, subject, to_email, html").eq("id", view).maybeSingle() : { data: null };
  const s = sendingStatus();

  return (
    <AdminShell staff={staff} active="/admin/email" title="Email outbox" flash={flash}>
      <div className="card stack">
        <dl className="kv">
          <dt>Status</dt><dd>{s.enabled ? "Sending" : `Safe mode: ${s.reason}`}</dd>
          <dt>From</dt><dd>{fromAddress()}</dd>
          <dt>Staff alerts go to</dt><dd>{staffInbox()}</dd>
        </dl>
        <form action={sendQueuedNow}><button className="btn small-btn" disabled={!s.enabled}>Send queued now</button> <span className="small muted">Also runs automatically after each form and once a day.</span></form>
      </div>
      <div className="tabs" style={{ marginTop: 20 }}>
        <a href="/admin/email" aria-current={!status ? "page" : undefined}>All</a>
        {STATUSES.map((x) => <a key={x} href={`/admin/email?status=${x}`} aria-current={status === x ? "page" : undefined}>{label(x)}</a>)}
      </div>
      {preview && (
        <div className="card" style={{ marginBottom: 20 }}>
          <p className="small" style={{ marginTop: 0 }}>To {preview.to_email} · <strong>{preview.subject}</strong> · <a href={`/admin/email${status ? `?status=${status}` : ""}`}>Close preview</a></p>
          <iframe title="Email preview" sandbox="" srcDoc={preview.html} style={{ width: "100%", height: 520, border: "1px solid var(--line)", borderRadius: 12 }} />
        </div>
      )}
      {!rows?.length ? <Empty>No emails yet.</Empty> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Queued</th><th>To</th><th>Email</th><th>Status</th><th></th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}>
              <td className="small">{dateTime(r.created_at)}</td>
              <td className="small">{r.to_email}</td>
              <td><a href={`/admin/email?view=${r.id}${status ? `&status=${status}` : ""}`}>{r.subject}</a><br /><span className="small muted">{r.template}</span></td>
              <td><Pill tone={toneFor(r.status)}>{label(r.status)}</Pill>{r.sent_at && <><br /><span className="small muted">{dateTime(r.sent_at)}</span></>}{r.last_error && <><br /><span className="small error">{r.last_error}</span></>}</td>
              <td>
                {(r.status === "queued" || r.status === "failed") && <form action={outboxAction}><input type="hidden" name="id" value={r.id} /><button name="act" value="cancel" className="link-btn small">Cancel</button></form>}
                {(r.status === "failed" || r.status === "cancelled") && <form action={outboxAction}><input type="hidden" name="id" value={r.id} /><button name="act" value="retry" className="link-btn small">Retry</button></form>}
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </AdminShell>
  );
}
