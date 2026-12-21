"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { excerpt, highlight, queryTerms, score, type GuideDoc } from "@/lib/search";
import { org } from "@/lib/config";

const SUGGESTIONS = ["tax credit", "who qualifies", "income limit", "Form 8525", "other states", "when it starts", "tutors"];
const MAX_GUIDES = 5;

function Marked({ text, terms }: { text: string; terms: string[][] }) {
  return <>{highlight(text, terms).map((p, i) => (p.hit ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>))}</>;
}

export function FaqSearch({ faqs, guides }: { faqs: { q: string; a: string }[]; guides: GuideDoc[] }) {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  // Read ?q= so a search can be linked to, and keep the address in step while typing.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("q");
    if (v) setQ(v);
  }, []);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (q.trim()) url.searchParams.set("q", q.trim()); else url.searchParams.delete("q");
    window.history.replaceState(null, "", url.toString());
  }, [q]);

  const terms = useMemo(() => queryTerms(q), [q]);
  const active = terms.length > 0;

  const { faqHits, guideHits, partial } = useMemo(() => {
    if (!active) return { faqHits: faqs.map((f) => ({ f, s: 0 })), guideHits: [] as { d: GuideDoc; s: number }[], partial: false };
    const rank = <T,>(items: T[], title: (x: T) => string, body: (x: T) => string) =>
      items.map((x) => ({ x, r: score(terms, title(x), body(x)) })).filter((s) => s.r.hits > 0);
    // Borough guides repeat the citywide one; show them only when the search names that borough.
    const ql = q.toLowerCase();
    const gPool = guides.filter((d) => !d.borough || ql.includes(d.borough.toLowerCase()) || (d.borough === "Staten Island" && ql.includes("staten")));
    const fr = rank(faqs, (f) => f.q, (f) => f.a);
    let gr = rank(gPool, (d) => `${d.guide} ${d.heading}`, (d) => d.text);
    let anyFull = fr.some((s) => s.r.all) || gr.some((s) => s.r.all);
    // Something only a borough guide answers: use the first borough guide that has it.
    if (!anyFull) {
      const boro = rank(guides.filter((d) => d.borough), (d) => `${d.guide} ${d.heading}`, (d) => d.text).filter((s) => s.r.all);
      if (boro.length) { gr = [...gr, boro[0]]; anyFull = true; }
    }
    // Show results that match every word. Only if nothing anywhere does, fall back to those matching most words.
    const need = Math.max(1, Math.ceil(terms.length / 2));
    const keep = (s: { r: { all: boolean; hits: number } }) => (anyFull ? s.r.all : s.r.hits >= need);
    const order = (a: { r: { hits: number; score: number } }, b: { r: { hits: number; score: number } }) => b.r.hits - a.r.hits || b.r.score - a.r.score;
    const fl = fr.filter(keep).sort(order);
    const gl = gr.filter(keep).sort(order);
    // One result per guide page: its best-matching section.
    const seen = new Set<string>();
    const gh = gl.filter(({ x }) => (seen.has(x.guide) ? false : (seen.add(x.guide), true))).slice(0, MAX_GUIDES).map(({ x, r }) => ({ d: x, s: r.score }));
    return { faqHits: fl.map(({ x, r }) => ({ f: x, s: r.score })), guideHits: gh, partial: !anyFull && (fl.length > 0 || gh.length > 0) };
  }, [active, terms, faqs, guides, q]);

  const none = active && !faqHits.length && !guideHits.length;

  return (
    <div className="faq-search-wrap">
      <form className="faq-search" role="search" onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }}>
        <label htmlFor="faq-q" className="sr-only">Search questions and guides</label>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <input
          id="faq-q" ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search by keyword: tax credit, income limit, Form 8525…" autoComplete="off" enterKeyHint="search"
        />
        {q && <button type="button" className="faq-clear" onClick={() => { setQ(""); input.current?.focus(); }} aria-label="Clear search">×</button>}
      </form>

      {!active ? (
        <div className="faq-chips" aria-label="Popular searches">
          {SUGGESTIONS.map((s) => <button key={s} type="button" className="faq-chip" onClick={() => setQ(s)}>{s}</button>)}
        </div>
      ) : (
        <p className="small muted faq-count" aria-live="polite">
          {none ? "No matches." : `${faqHits.length} question${faqHits.length === 1 ? "" : "s"}${guideHits.length ? ` and ${guideHits.length} guide${guideHits.length === 1 ? "" : "s"}` : ""}${partial ? " match some of your words" : ""}.`}
        </p>
      )}

      {guideHits.length > 0 && (
        <div className="faq-guides">
          <div className="eyebrow">From our guides</div>
          {guideHits.map(({ d }) => (
            <Link key={d.href} href={d.href} className="faq-guide">
              <strong><Marked text={d.guide} terms={terms} /></strong>
              {d.heading && <span className="faq-guide-sec"><Marked text={d.heading} terms={terms} /></span>}
              <span className="small muted"><Marked text={excerpt(d.text, terms)} terms={terms} /></span>
            </Link>
          ))}
        </div>
      )}

      {faqHits.length > 0 && (
        <div className="faq" style={{ marginTop: active ? 16 : 24 }}>
          {active && guideHits.length > 0 && <div className="eyebrow">Questions</div>}
          {faqHits.map(({ f }) => (
            <details key={f.q} open={active && faqHits.length <= 3 ? true : undefined}>
              <summary><span><Marked text={f.q} terms={terms} /></span></summary>
              <p><Marked text={f.a} terms={terms} /></p>
            </details>
          ))}
        </div>
      )}

      {none && (
        <div className="card compact" style={{ marginTop: 16 }}>
          <p style={{ margin: 0 }}>
            We couldn&apos;t find that. Try fewer or different words, browse <Link href="/guides">all guides</Link>, or email us at{" "}
            <a href={`mailto:${org.email}`}>{org.email}</a>.
          </p>
        </div>
      )}
    </div>
  );
}
