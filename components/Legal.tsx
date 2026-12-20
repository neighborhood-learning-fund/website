import Link from "next/link";
import { Fragment } from "react";

export type LegalSection = { h: string; p?: string[]; ul?: string[] };

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!m) return <Fragment key={i}>{part}</Fragment>;
        return m[2].startsWith("/") ? <Link key={i} href={m[2]}>{m[1]}</Link> : <a key={i} href={m[2]}>{m[1]}</a>;
      })}
    </>
  );
}

export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <section className="section guide">
      <div className="wrap narrow">
        <h1 className="page-title">{title}</h1>
        <p className="muted small">Last updated {updated}</p>
        <p className="lede"><Rich text={intro} /></p>
        {sections.map((s) => (
          <div key={s.h} className="guide-section">
            <h2>{s.h}</h2>
            {s.p?.map((t, i) => <p key={i}><Rich text={t} /></p>)}
            {s.ul && <ul>{s.ul.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>}
          </div>
        ))}
      </div>
    </section>
  );
}
