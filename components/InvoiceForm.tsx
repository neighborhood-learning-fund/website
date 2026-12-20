"use client";

import { useMemo, useState } from "react";
import { Select } from "./Select";
import { rateFor, type ProviderRates } from "@/lib/rules/invoice";

type Award = { id: number; label: string; remainingCents: number };
type Line = { key: number; awardId: string; sessionDate: string; hours: string; format: string; description: string };

const money = (c: number) => `$${(c / 100).toFixed(2)}`;

export function InvoiceForm({ token, today, rates, awards }: { token: string; today: string; rates: ProviderRates; awards: Award[] }) {
  const thisMonth = today.slice(0, 7);
  const [period, setPeriod] = useState(thisMonth);
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<Line[]>([{ key: 1, awardId: "", sessionDate: "", hours: "1", format: "one_on_one", description: "" }]);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState<{ id: number; total: number } | null>(null);
  const months = useMemo(() => {
    const out: string[] = [];
    const d = new Date(`${thisMonth}-15T12:00:00Z`);
    for (let i = 0; i < 6; i++) { out.push(d.toISOString().slice(0, 7)); d.setUTCMonth(d.getUTCMonth() - 1); }
    return out;
  }, [thisMonth]);

  const amount = (l: Line) => {
    const h = Number(l.hours);
    return l.format === "one_on_one" || l.format === "small_group" ? Math.round(rateFor(l.format, rates) * (h > 0 ? h : 0)) : 0;
  };
  const [py, pm] = period.split("-").map(Number);
  const monthEnd = `${period}-${String(new Date(Date.UTC(py, pm, 0)).getUTCDate()).padStart(2, "0")}`;
  const maxDate = today < monthEnd ? today : monthEnd;
  const total = lines.reduce((s, l) => s + amount(l), 0);
  const upd = (key: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const add = () => setLines((ls) => [...ls, { ...ls[ls.length - 1], key: Math.max(...ls.map((l) => l.key)) + 1, sessionDate: "", description: "" }]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrors([]);
    const res = await fetch(`/api/provider/${token}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ periodMonth: period, note, lines: lines.map((l) => ({ awardId: Number(l.awardId), sessionDate: l.sessionDate, hours: Number(l.hours), format: l.format, description: l.description })) }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) setDone({ id: data.id, total: data.totalCents });
    else setErrors(data.errors || ["Something went wrong. Please try again."]);
  }

  if (done) return <div className="success">Invoice #{done.id} for {money(done.total)} submitted. We emailed you a copy and will review it soon. <a href="">Reload</a> to see it below.</div>;

  return (
    <form className="form card" onSubmit={submit}>
      <div className="field" style={{ maxWidth: 260 }}>
        <label htmlFor="inv-month">Month you&apos;re billing</label>
        <Select id="inv-month" value={period} onChange={setPeriod} options={months.map((m) => ({ value: m, label: new Date(`${m}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) }))} />
      </div>
      {lines.map((l, i) => (
        <div className="line-row" key={l.key}>
          <div className="field"><label htmlFor={`s-${l.key}`}>Student</label>
            <Select id={`s-${l.key}`} value={l.awardId} onChange={(v) => upd(l.key, { awardId: v })} required options={[{ value: "", label: "Choose" }, ...awards.map((a) => ({ value: String(a.id), label: a.label, hint: `${money(a.remainingCents)} left` }))]} />
          </div>
          <div className="field"><label htmlFor={`d-${l.key}`}>Date</label><input id={`d-${l.key}`} type="date" required min={`${period}-01`} max={maxDate} value={l.sessionDate} onChange={(e) => upd(l.key, { sessionDate: e.target.value })} /></div>
          <div className="field"><label htmlFor={`h-${l.key}`}>Hours</label><input id={`h-${l.key}`} inputMode="decimal" required value={l.hours} onChange={(e) => upd(l.key, { hours: e.target.value.replace(/[^0-9.]/g, "") })} /></div>
          <div className="field"><label htmlFor={`f-${l.key}`}>Format</label>
            <Select id={`f-${l.key}`} value={l.format} onChange={(v) => upd(l.key, { format: v })} options={[{ value: "one_on_one", label: "One-on-one" }, { value: "small_group", label: "Small group" }]} />
          </div>
          <div className="field"><label htmlFor={`n-${l.key}`}>What you covered</label><input id={`n-${l.key}`} value={l.description} maxLength={300} onChange={(e) => upd(l.key, { description: e.target.value })} placeholder="e.g. Fractions review" /></div>
          <div className="field"><span className="small">{money(amount(l))}</span>{lines.length > 1 && <button type="button" className="link-btn small" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} aria-label={`Remove session ${i + 1}`}>Remove</button>}</div>
        </div>
      ))}
      <div><button type="button" className="btn secondary small-btn" onClick={add}>Add another session</button></div>
      <div className="field"><label htmlFor="inv-note">Note to us (optional)</label><textarea id="inv-note" rows={2} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} /></div>
      <p style={{ margin: 0 }}><strong>Total: {money(total)}</strong></p>
      <label className="check small"><input type="checkbox" required /> <span>These sessions happened as listed, with the student present, and I keep attendance records I can show on request.</span></label>
      {errors.length > 0 && <ul className="error" role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      <button className="btn" disabled={busy}>{busy ? "Submitting…" : "Submit invoice"}</button>
    </form>
  );
}
