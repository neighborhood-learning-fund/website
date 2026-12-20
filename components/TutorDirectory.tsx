"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BOROUGHS, GRADE_BANDS, SUBJECTS, formatsFor, isOnline, type Provider } from "@/lib/programs";
import { Select, opts } from "./Select";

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
        <div className="field">
          <label htmlFor="flt-borough" className="small muted">Borough</label>
          <Select id="flt-borough" value={borough} onChange={setBorough} options={[{ value: "", label: "All boroughs" }, ...opts(BOROUGHS)]} />
        </div>
        <div className="field">
          <label htmlFor="flt-subject" className="small muted">Subject</label>
          <Select id="flt-subject" value={subject} onChange={setSubject} options={[{ value: "", label: "All subjects" }, ...opts(SUBJECTS)]} />
        </div>
        <div className="field">
          <label htmlFor="flt-grade" className="small muted">Grades</label>
          <Select id="flt-grade" value={grade} onChange={setGrade} options={[{ value: "", label: "All grades" }, ...opts(GRADE_BANDS)]} />
        </div>
        {online && (
          <div className="field">
            <label htmlFor="flt-format" className="small muted">Format</label>
            <Select id="flt-format" value={format} onChange={setFormat} options={[{ value: "", label: "In person or online" }, ...opts(formatsFor(true))]} />
          </div>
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
