"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BOROUGHS, GRADE_BANDS, SUBJECTS, formatsFor, isOnline, type Provider } from "@/lib/programs";

export function TutorDirectory({ providers, applyOpen, online = false }: { providers: Provider[]; applyOpen: boolean; online?: boolean }) {
  const [borough, setBorough] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [format, setFormat] = useState("");

  const shown = useMemo(
    () =>
      providers.filter(
        (p) =>
          (!borough || p.borough === borough || (online && isOnline(p))) &&
          (!subject || p.subjects.includes(subject)) &&
          (!grade || p.grades.includes(grade)) &&
          (!format || p.formats.includes(format)),
      ),
    [providers, borough, subject, grade, format, online],
  );

  return (
    <div>
      <div className="filters" role="search" aria-label="Filter tutors">
        <label className="field">
          <span className="small muted">Borough</span>
          <select value={borough} onChange={(e) => setBorough(e.target.value)}>
            <option value="">All boroughs</option>
            {BOROUGHS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="small muted">Subject</span>
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">All subjects</option>
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="small muted">Grades</span>
          <select value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="">All grades</option>
            {GRADE_BANDS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        {online && (
          <label className="field">
            <span className="small muted">Format</span>
            <select value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="">In person or online</option>
              {formatsFor(true).map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
        )}
      </div>

      <p className="small muted" aria-live="polite">
        {shown.length} of {providers.length} approved provider{providers.length === 1 ? "" : "s"}
      </p>

      {shown.length === 0 ? (
        <div className="callout">
          No approved providers match those filters yet. Try another borough or subject.
        </div>
      ) : (
        <div className="provider-grid">
          {shown.map((p) => (
            <article key={p.id} className="provider-card">
              <div className="provider-head">
                <h3>{p.name}</h3>
                <span className={`tag ${p.accepting_students ? "open" : "full"}`}>
                  {p.accepting_students ? "Taking students" : "Full for now"}
                </span>
              </div>
              <p className="small muted provider-where">
                {p.neighborhood ? `${p.neighborhood}, ` : ""}
                {p.borough}
                {online && isOnline(p) ? " · also online, any borough" : ""}
              </p>
              {p.description && <p className="small">{p.description}</p>}
              <dl className="provider-facts small">
                <div><dt>Subjects</dt><dd>{p.subjects.join(", ") || "Ask the provider"}</dd></div>
                <div><dt>Grades</dt><dd>{p.grades.join(", ") || "Ask the provider"}</dd></div>
                <div><dt>Format</dt><dd>{p.formats.join(", ") || "Ask the provider"}</dd></div>
                {p.languages && <div><dt>Languages</dt><dd>{p.languages}</dd></div>}
              </dl>
              <div className="btn-row">
                {applyOpen && p.accepting_students && (
                  <Link className="btn" href={`/families/apply?provider=${p.id}`}>Choose this provider</Link>
                )}
                {p.website && (
                  <a className="btn secondary" href={p.website} target="_blank" rel="noopener noreferrer">Website</a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
