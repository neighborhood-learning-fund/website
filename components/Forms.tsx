"use client";

import { useState } from "react";
import { BOROUGHS, GRADE_BANDS, RATE_CAPS, SUBJECTS, formatsFor } from "@/lib/programs";

async function post(url: string, body: unknown): Promise<{ ok: boolean; data: any }> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

/* ---------- Donate ---------- */

const PRESETS = [1700, 850, 500, 250];

export function DonateForm({ creditCap }: { creditCap: number }) {
  const [amount, setAmount] = useState<number>(1700);
  const [custom, setCustom] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [intends, setIntends] = useState(false);
  const [noDesig, setNoDesig] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const value = custom ? Number(custom) : amount;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const { ok, data } = await post("/api/checkout", {
      amount: value, firstName: first, lastName: last, email, intendsCredit: intends, noDesignation: noDesig,
    });
    if (ok && data.url) {
      window.location.href = data.url;
    } else {
      setErr(data.error || "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="field">
        <span className="legend">Amount</span>
        <div className="amounts">
          {PRESETS.map((p) => (
            <button type="button" key={p} className="amount" aria-pressed={!custom && amount === p}
              onClick={() => { setAmount(p); setCustom(""); }}>
              ${p.toLocaleString()}
            </button>
          ))}
        </div>
        <input aria-label="Other amount" inputMode="decimal" placeholder="Other amount"
          value={custom} onChange={(e) => setCustom(e.target.value.replace(/[^0-9.]/g, ""))} />
        {value > creditCap && (
          <span className="small muted">
            The tax credit is capped at ${creditCap.toLocaleString()} per person. Anything above that is a regular gift.
          </span>
        )}
      </div>

      <div className="row-2">
        <div className="field">
          <label htmlFor="first">First name</label>
          <input id="first" required value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" />
        </div>
        <div className="field">
          <label htmlFor="last">Last name</label>
          <input id="last" required value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="email">Email (your acknowledgment and donor number go here)</label>
        <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </div>

      <label className="check">
        <input type="checkbox" checked={intends} onChange={(e) => setIntends(e.target.checked)} />
        <span>I intend this cash contribution to qualify for the Federal Scholarship Tax Credit.</span>
      </label>
      <label className="check">
        <input type="checkbox" checked={noDesig} onChange={(e) => setNoDesig(e.target.checked)} />
        <span>I understand my gift goes to the shared scholarship fund, cannot be designated for a particular student or tutoring provider, and gives me nothing in return.</span>
      </label>

      <p className="small muted">
        Married? Each spouse gives separately under their own name so each receives their own donor number. Bank
        transfer keeps more of your gift for scholarships.
      </p>

      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn" type="submit" disabled={busy || !intends || !noDesig || !(value >= 10)}>
        {busy ? "Opening secure checkout…" : `Give $${(value || 0).toLocaleString()}`}
      </button>
    </form>
  );
}

/* ---------- Waitlist (before approval) ---------- */

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    setErr("");
    const { ok, data } = await post("/api/waitlist", { email });
    if (ok) setState("done");
    else { setErr(data.error || "Please try again."); setState("idle"); }
  }

  if (state === "done") {
    return <div className="success">You&apos;re on the list. We&apos;ll email you the day donations open.</div>;
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="wl-email">Email</label>
        <input id="wl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn" disabled={state === "busy"}>Notify me when donations open</button>
    </form>
  );
}

/* ---------- Families ---------- */

const SERVICES = ["Reading", "Math", "Science", "Writing", "Special needs support", "Homework help", "Test readiness"];

export function FamilyForm() {
  const [f, setF] = useState({ parentName: "", email: "", phone: "", county: "", children: "1", grades: "", schoolType: "Public", language: "English", notes: "" });
  const [services, setServices] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    setErr("");
    const { ok, data } = await post("/api/families", { ...f, children: Number(f.children), services });
    if (ok) setState("done");
    else { setErr(data.error || "Please try again."); setState("idle"); }
  }

  if (state === "done") {
    return (
      <div className="success">
        <strong>Thank you.</strong> We&apos;ll email you when applications open with a secure link to confirm your
        household income and choose a tutor.
      </div>
    );
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="row-2">
        <div className="field"><label htmlFor="pn">Parent or guardian name</label><input id="pn" required value={f.parentName} onChange={set("parentName")} /></div>
        <div className="field"><label htmlFor="fe">Email</label><input id="fe" type="email" required value={f.email} onChange={set("email")} /></div>
      </div>
      <div className="row-2">
        <div className="field"><label htmlFor="ph">Phone (optional)</label><input id="ph" value={f.phone} onChange={set("phone")} /></div>
        <div className="field">
          <label htmlFor="co">Borough</label>
          <select id="co" required value={f.county} onChange={set("county")}>
            <option value="">Choose…</option>
            {BOROUGHS.map((b) => <option key={b}>{b}</option>)}
            <option>Outside New York City</option>
          </select>
        </div>
      </div>
      <div className="row-2">
        <div className="field">
          <label htmlFor="ch">Number of children</label>
          <select id="ch" value={f.children} onChange={set("children")}>
            {Array.from({ length: 8 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="gr">Grades (fall 2027)</label><input id="gr" placeholder="e.g. 3rd and 7th" value={f.grades} onChange={set("grades")} /></div>
      </div>
      <div className="row-2">
        <div className="field">
          <label htmlFor="st">School type</label>
          <select id="st" value={f.schoolType} onChange={set("schoolType")}>
            <option>Public</option><option>Charter</option><option>Private</option><option>Home</option>
          </select>
        </div>
        <div className="field"><label htmlFor="la">Preferred language</label><input id="la" value={f.language} onChange={set("language")} /></div>
      </div>
      <div className="field">
        <span className="legend">What help would be most useful?</span>
        <div className="chips">
          {SERVICES.map((s) => (
            <label key={s} className="chip">
              <input type="checkbox" checked={services.includes(s)}
                onChange={(e) => setServices(e.target.checked ? [...services, s] : services.filter((x) => x !== s))} />
              {s}
            </label>
          ))}
        </div>
      </div>
      <div className="field"><label htmlFor="no">Anything else we should know? (optional)</label><textarea id="no" rows={3} value={f.notes} onChange={set("notes")} /></div>
      <p className="small muted">
        Don&apos;t upload tax documents here. When applications open, we&apos;ll send a secure link to verify income.
      </p>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn" disabled={state === "busy"}>Join the 2027–28 interest list</button>
    </form>
  );
}

/* ---------- Providers ---------- */


function Chips({ items, value, onChange }: { items: readonly string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="chips">
      {items.map((s) => (
        <label key={s} className="chip">
          <input type="checkbox" checked={value.includes(s)}
            onChange={(e) => onChange(e.target.checked ? [...value, s] : value.filter((x) => x !== s))} />
          {s}
        </label>
      ))}
    </div>
  );
}

export function ProviderForm({ online = false }: { online?: boolean }) {
  const [f, setF] = useState({
    businessName: "", contactName: "", email: "", phone: "", website: "", address: "", services: "", languages: "English",
    tutorCount: "", tutorQualifications: "", rateOneOnOne: "", rateGroup: "",
  });
  const [boroughs, setBoroughs] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [grades, setGrades] = useState<string[]>([]);
  const [formats, setFormats] = useState<string[]>([]);
  const [checks, setChecks] = useState({ screening: false, insurance: false, outsideHome: false, terms: false });
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });
  const tick = (k: keyof typeof checks) => (e: React.ChangeEvent<HTMLInputElement>) => setChecks({ ...checks, [k]: e.target.checked });
  const allChecked = Object.values(checks).every(Boolean);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    setErr("");
    const { ok, data } = await post("/api/providers", {
      ...f, boroughs, subjects, grades, formats,
      attestsScreening: checks.screening, hasInsurance: checks.insurance, sessionsOutsideHome: checks.outsideHome, acceptsTerms: checks.terms,
    });
    if (ok) setState("done");
    else { setErr(data.error || "Please try again."); setState("idle"); }
  }

  if (state === "done") {
    return (
      <div className="success">
        <strong>Application received.</strong> We review within two weeks. If you&apos;re a fit, we&apos;ll send the provider
        agreement for e-signature and ask for your W-9, insurance certificate and tutor roster.
      </div>
    );
  }
  return (
    <form className="form" onSubmit={submit}>
      <h3 className="form-step">1. Your organization</h3>
      <div className="row-2">
        <div className="field"><label htmlFor="bn">Business or organization name</label><input id="bn" required value={f.businessName} onChange={set("businessName")} /></div>
        <div className="field"><label htmlFor="cn">Contact name</label><input id="cn" required value={f.contactName} onChange={set("contactName")} /></div>
      </div>
      <div className="row-2">
        <div className="field"><label htmlFor="pe">Email</label><input id="pe" type="email" required value={f.email} onChange={set("email")} /></div>
        <div className="field"><label htmlFor="pp">Phone</label><input id="pp" value={f.phone} onChange={set("phone")} /></div>
      </div>
      <div className="row-2">
        <div className="field"><label htmlFor="ws">Website</label><input id="ws" value={f.website} onChange={set("website")} /></div>
        <div className="field"><label htmlFor="pa">Where sessions happen (address)</label><input id="pa" required value={f.address} onChange={set("address")} /></div>
      </div>
      <div className="field"><span className="legend">Boroughs you serve</span><Chips items={BOROUGHS} value={boroughs} onChange={setBoroughs} /></div>

      <h3 className="form-step">2. Your tutoring</h3>
      <div className="field"><span className="legend">Subjects</span><Chips items={SUBJECTS} value={subjects} onChange={setSubjects} /></div>
      <div className="field"><span className="legend">Grades</span><Chips items={GRADE_BANDS} value={grades} onChange={setGrades} /></div>
      <div className="field"><span className="legend">Format</span><Chips items={formatsFor(online)} value={formats} onChange={setFormats} /></div>
      <div className="field"><label htmlFor="sv">Describe your program for families (1–3 sentences)</label><textarea id="sv" rows={3} required value={f.services} onChange={set("services")} /></div>
      <div className="row-2">
        <div className="field"><label htmlFor="lg">Languages tutors speak</label><input id="lg" value={f.languages} onChange={set("languages")} /></div>
        <div className="field"><label htmlFor="tc">Number of tutors</label><input id="tc" inputMode="numeric" value={f.tutorCount} onChange={set("tutorCount")} /></div>
      </div>
      <div className="field">
        <label htmlFor="tq">Tutor qualifications</label>
        <textarea id="tq" rows={3} required placeholder="e.g. 4 NYS-certified teachers; 2 former NYC teachers; 1 engineer tutoring math" value={f.tutorQualifications} onChange={set("tutorQualifications")} />
        <span className="small muted">Federal rules: each tutor is a licensed teacher, a current or former teacher at an accredited school, or a subject-matter expert, and is not related to the student.</span>
      </div>

      <h3 className="form-step">3. Rates</h3>
      <div className="row-2">
        <div className="field"><label htmlFor="r1">Your private-pay rate, one-on-one ($/hour)</label><input id="r1" inputMode="decimal" value={f.rateOneOnOne} onChange={set("rateOneOnOne")} /></div>
        <div className="field"><label htmlFor="r2">Your private-pay rate, small group ($/student/hour)</label><input id="r2" inputMode="decimal" value={f.rateGroup} onChange={set("rateGroup")} /></div>
      </div>
      <p className="small muted">We pay your normal rate up to ${RATE_CAPS.oneOnOne}/hour one-on-one and ${RATE_CAPS.groupPerStudent} per student per hour in groups, and you don&apos;t bill families for covered hours.</p>

      <h3 className="form-step">4. Confirm</h3>
      <label className="check"><input type="checkbox" checked={checks.screening} onChange={tick("screening")} /><span>Every tutor passes a criminal background check and sex-offender registry check before working with students.</span></label>
      <label className="check"><input type="checkbox" checked={checks.insurance} onChange={tick("insurance")} /><span>We carry general liability insurance of at least $1 million per occurrence, or will before our first session.</span></label>
      <label className="check"><input type="checkbox" checked={checks.outsideHome} onChange={tick("outsideHome")} /><span>
          {online
            ? "Sessions happen in person outside the student\u2019s home (our center, a school, a library or another community space), or online by live video with a parent or guardian able to see every session."
            : "Sessions happen outside the student\u2019s home: at our center, a school, a library or another community space."}
        </span></label>
      <label className="check"><input type="checkbox" checked={checks.terms} onChange={tick("terms")} /><span>We&apos;ll invoice the Fund monthly with attendance, and we never give anything to donors.</span></label>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn" disabled={state === "busy" || !allChecked}>{state === "busy" ? "Sending…" : "Submit application"}</button>
    </form>
  );
}
