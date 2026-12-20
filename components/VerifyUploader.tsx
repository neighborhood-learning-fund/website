"use client";

import { useRef, useState } from "react";

type Item = { id: number; name: string; state: "uploading" | "done" | "error"; error?: string };
const MAX = 10 * 1024 * 1024;
const ACCEPT = "application/pdf,image/jpeg,image/png,image/heic,image/heif,.heic,.heif";

function typeOf(f: File): string {
  if (f.type) return f.type;
  const ext = f.name.split(".").pop()?.toLowerCase();
  return ext === "heic" ? "image/heic" : ext === "heif" ? "image/heif" : ext === "pdf" ? "application/pdf" : "";
}

export function VerifyUploader({ token, existing }: { token: string; existing: string[] }) {
  const [items, setItems] = useState<Item[]>(existing.map((name, i) => ({ id: -1 - i, name, state: "done" })));
  const [over, setOver] = useState(false);
  const [finished, setFinished] = useState(false);
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const api = (body: unknown) => fetch(`/api/verify/${token}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => ({})) }));
  const nextId = useRef(1);
  const set = (id: number, patch: Partial<Item>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  async function upload(files: FileList | File[]) {
    setErr("");
    for (const file of Array.from(files)) {
      const type = typeOf(file);
      const index = nextId.current++;
      setItems((xs) => [...xs, { id: index, name: file.name, state: "uploading" }]);
      if (file.size > MAX) { set(index, { state: "error", error: "Over 10 MB" }); continue; }
      const start = await api({ action: "start", type, size: file.size, name: file.name });
      if (!start.ok) { set(index, { state: "error", error: start.data.error || "Couldn't start" }); continue; }
      const put = await fetch(start.data.url, { method: "PUT", headers: { "Content-Type": type, "x-upsert": "false" }, body: file }).catch(() => null);
      if (!put || !put.ok) { set(index, { state: "error", error: "Upload failed. Check your connection and try again." }); continue; }
      const fin = await api({ action: "finish", path: start.data.path, name: file.name, type, size: file.size });
      set(index, fin.ok ? { state: "done" } : { state: "error", error: fin.data.error || "Couldn't save" });
    }
  }

  async function done() {
    setErr("");
    const r = await api({ action: "done" });
    if (r.ok) setFinished(true);
    else setErr(r.data.error || "Please try again.");
  }

  if (finished) return <div className="success">Thank you. We received your documents and emailed you a confirmation. We&apos;ll be in touch if we need anything else.</div>;
  const uploading = items.some((i) => i.state === "uploading");
  const count = items.filter((i) => i.state === "done").length;

  return (
    <div className="form">
      <div className={`upload-drop ${over ? "over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) upload(e.dataTransfer.files); }}>
        <p style={{ marginTop: 0 }}><strong>Drag files here</strong> or</p>
        <button type="button" className="btn secondary" onClick={() => input.current?.click()}>Choose files or take a photo</button>
        <input ref={input} type="file" accept={ACCEPT} multiple hidden onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ""; }} />
        <p className="small muted" style={{ marginBottom: 0 }}>PDF, JPG, PNG or HEIC · up to 10 MB each</p>
      </div>
      {items.length > 0 && (
        <ul className="file-list" aria-live="polite">
          {items.map((it) => (
            <li key={it.id}><span>{it.name}</span><span className={`small ${it.state === "error" ? "error" : "muted"}`}>{it.state === "uploading" ? "Uploading…" : it.state === "done" ? "Uploaded ✓" : it.error}</span></li>
          ))}
        </ul>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      <button type="button" className="btn" disabled={!count || uploading} onClick={done}>I&apos;m done uploading ({count})</button>
    </div>
  );
}
