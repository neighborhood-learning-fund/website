"use client";

import { useMemo, useState } from "react";
import { BOROUGHS, INCOME_BANDS, SUBJECTS, isOnline, type Provider } from "@/lib/programs";
import { Select, opts, type SelectOption } from "./Select";
import { NYC_RULE_SHORT } from "./NycResidency";

type Student = { firstName: string; grade: string; school: string; schoolType: string; subjects: string[] };
const GRADES = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const blankStudent = (): Student => ({ firstName: "", grade: "", school: "", schoolType: "Public", subjects: [] });

export function FamilyApplication({ providers, preselected, online = false }: { providers: Provider[]; preselected?: number; online?: boolean }) {
  const pre = providers.find((p) => p.id === preselected);
  const [f, setF] = useState({
    parentName: "", email: "", phone: "", address: "", borough: pre?.borough ?? "", householdSize: "3",
    incomeBand: "", language: "English", notes: "",
  });
  const [students, setStudents] = useState<Student[]>([blankStudent()]);
  const [choice1, setChoice1] = useState<string>(pre ? String(pre.id) : "");
  const [choice2, setChoice2] = useState<string>("");
  const [showAll, setShowAll] = useState(false);
  const [attests, setAttests] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });
  const setStudent = (i: number, patch: Partial<Student>) =>
    setStudents(students.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const open = providers.filter((p) => p.accepting_students);
  const nearby = useMemo(
    () => (showAll || !f.borough ? open : open.filter((p) => p.borough === f.borough || (online && isOnline(p)))),
    [open, f.borough, showAll, online],
  );
  const options = (exclude?: string): SelectOption[] =>
    nearby.filter((p) => String(p.id) !== exclude).map((p) => ({
      value: String(p.id),
      label: p.name,
      hint: `${p.neighborhood ? `${p.neighborhood}, ` : ""}${p.borough}${online && isOnline(p) ? " or online" : ""} · ${p.subjects.slice(0, 3).join(", ")}`,
    }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setState("busy");
    const res = await fetch("/api/family-applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...f, householdSize: Number(f.householdSize), students,
        providerChoice1: choice1 ? Number(choice1) : null, providerChoice2: choice2 ? Number(choice2) : null,
        attestsTrue: attests,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setState("done");
    else { setErr(data.error || "Please try again."); setState("idle"); }
  }

  if (state === "done") {
    return (
      <div className="success">
        <strong>Application received.</strong> We&apos;ll email you within two weeks with a secure link to confirm your
        household income. Once that&apos;s done, we tell you and your chosen provider the scholarship amount, and you can
        book your first session.
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3 className="form-step">1. About you</h3>
      <div className="row-2">
        <div className="field"><label htmlFor="pn">Parent or guardian name</label><input id="pn" required value={f.parentName} onChange={set("parentName")} autoComplete="name" /></div>
        <div className="field"><label htmlFor="em">Email</label><input id="em" type="email" required value={f.email} onChange={set("email")} autoComplete="email" /></div>
      </div>
      <div className="row-2">
        <div className="field"><label htmlFor="ph">Phone (optional)</label><input id="ph" value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
        <div className="field"><label htmlFor="la">Preferred language</label><input id="la" value={f.language} onChange={set("language")} /></div>
      </div>
      <div className="field"><label htmlFor="ad">Home address (where your child lives)</label><input id="ad" required value={f.address} onChange={set("address")} autoComplete="street-address" /><span className="small muted">{NYC_RULE_SHORT} Where your child lives counts, not where they go to school.</span></div>
      <div className="row-2">
        <div className="field">
          <label htmlFor="bo">Borough</label>
          <Select id="bo" required value={f.borough} onChange={(v) => setF({ ...f, borough: v })} options={opts(BOROUGHS)} />
        </div>
        <div className="field">
          <label htmlFor="hs">People in your household</label>
          <Select id="hs" value={f.householdSize} onChange={(v) => setF({ ...f, householdSize: v })} options={opts(Array.from({ length: 12 }, (_, i) => i + 1))} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="ib">Household income last year, before taxes</label>
        <Select id="ib" required value={f.incomeBand} onChange={(v) => setF({ ...f, incomeBand: v })} options={opts(INCOME_BANDS)} />
        <span className="small muted">An estimate is fine. We confirm it later through a secure link, never on this form.</span>
      </div>

      <h3 className="form-step">2. Your children</h3>
      {students.map((s, i) => (
        <fieldset key={i} className="student">
          <legend className="small">Child {i + 1}</legend>
          <div className="row-2">
            <div className="field"><label htmlFor={`sf${i}`}>First name</label><input id={`sf${i}`} required value={s.firstName} onChange={(e) => setStudent(i, { firstName: e.target.value })} /></div>
            <div className="field">
              <label htmlFor={`sg${i}`}>Grade this school year</label>
              <Select id={`sg${i}`} required value={s.grade} onChange={(v) => setStudent(i, { grade: v })}
                options={GRADES.map((g) => ({ value: g, label: g === "K" ? "Kindergarten" : `Grade ${g}` }))} />
            </div>
          </div>
          <div className="row-2">
            <div className="field"><label htmlFor={`ss${i}`}>School name</label><input id={`ss${i}`} required value={s.school} onChange={(e) => setStudent(i, { school: e.target.value })} /></div>
            <div className="field">
              <label htmlFor={`st${i}`}>School type</label>
              <Select id={`st${i}`} value={s.schoolType} onChange={(v) => setStudent(i, { schoolType: v })} options={[{ value: "Public", label: "Public" }, { value: "Charter", label: "Charter" }, { value: "Private", label: "Private" }, { value: "Home", label: "Home school" }]} />
            </div>
          </div>
          <div className="field">
            <span className="legend">Help needed</span>
            <div className="chips">
              {SUBJECTS.map((sub) => (
                <label key={sub} className="chip">
                  <input type="checkbox" checked={s.subjects.includes(sub)}
                    onChange={(e) => setStudent(i, { subjects: e.target.checked ? [...s.subjects, sub] : s.subjects.filter((x) => x !== sub) })} />
                  {sub}
                </label>
              ))}
            </div>
          </div>
          {students.length > 1 && (
            <button type="button" className="link-btn small" onClick={() => setStudents(students.filter((_, j) => j !== i))}>Remove child {i + 1}</button>
          )}
        </fieldset>
      ))}
      {students.length < 6 && (
        <button type="button" className="btn secondary" onClick={() => setStudents([...students, blankStudent()])}>Add another child</button>
      )}

      <h3 className="form-step">3. Choose a tutoring provider</h3>
      {open.length === 0 ? (
        <p className="small muted">No providers are taking students right now. Leave this blank and we&apos;ll match you.</p>
      ) : (
        <>
          <p className="small muted">
            {f.borough && !showAll ? `Showing providers in ${f.borough}${online ? " and online" : ""}. ` : ""}
            <a href="/tutors" target="_blank" rel="noopener">Compare providers</a> in a new tab.
          </p>
          <div className="field">
            <label htmlFor="c1">First choice</label>
            <Select id="c1" value={choice1} onChange={(v) => { setChoice1(v); if (v === choice2) setChoice2(""); }}
              options={[
                { value: "", label: "No preference, match me" },
                ...(pre && !nearby.some((p) => p.id === pre.id) ? [{ value: String(pre.id), label: pre.name, hint: pre.borough }] : []),
                ...options(),
              ]} />
          </div>
          <div className="field">
            <label htmlFor="c2">Second choice (optional)</label>
            <Select id="c2" value={choice2} onChange={setChoice2} disabled={!choice1} placeholder="None"
              options={[{ value: "", label: "None" }, ...options(choice1)]} />
          </div>
          {f.borough && (
            <label className="check small">
              <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
              <span>Show providers in every borough</span>
            </label>
          )}
        </>
      )}

      <div className="field"><label htmlFor="no">Anything else we should know? (optional)</label><textarea id="no" rows={3} value={f.notes} onChange={set("notes")} /></div>

      <label className="check">
        <input type="checkbox" checked={attests} onChange={(e) => setAttests(e.target.checked)} />
        <span>What I&apos;ve written is true. I understand the scholarship is paid to the provider, not to me, and that no tutor may be related to my child.</span>
      </label>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn" disabled={state === "busy" || !attests}>{state === "busy" ? "Sending…" : "Submit application"}</button>
      <p className="small muted">Don&apos;t upload tax documents here. Applying is free and separate from donating.</p>
    </form>
  );
}
