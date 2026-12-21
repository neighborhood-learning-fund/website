// Keyword search for the FAQ page. Pure functions: the index is built on the server and matched in the browser.
import type { Guide } from "./guides/types";
import { GUIDE_FAQ_ANCHOR, guidePath, sectionAnchor } from "./guides/types";

export type GuideDoc = {
  guide: string;   // guide title shown to the reader
  borough?: string; // borough guides repeat the citywide guide, so they only show when the search names the borough
  heading: string; // section or question; "" for the guide as a whole
  text: string;    // plain text that is searched and excerpted
  href: string;
};

const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

// One searchable entry per guide, per section and per guide question (English guides).
export function guideDocs(guides: Guide[]): GuideDoc[] {
  const out: GuideDoc[] = [];
  for (const g of guides) {
    const base = guidePath("en", g.slug);
    const b = g.borough;
    const push = (d: GuideDoc) => out.push(b ? { ...d, borough: b } : d);
    push({ guide: g.h1, heading: "", text: plain(`${g.description} ${g.intro}`), href: base });
    for (const s of g.sections) {
      push({ guide: g.h1, heading: s.h, text: plain([...(s.p ?? []), ...(s.ul ?? []), ...(s.ol ?? [])].join(" ")), href: `${base}#${sectionAnchor(s.h)}` });
    }
    for (const f of g.faqs ?? []) push({ guide: g.h1, heading: f.q, text: plain(f.a), href: `${base}#${GUIDE_FAQ_ANCHOR}` });
  }
  return out;
}

const STOP = new Set("a an and are as at be by can do does for from how i if in is it its me my of on or our so that the this to was we what when where which who why will with you your".split(" "));

// Words people use for the same idea. Each word in a group also finds the others.
const SYNONYMS: string[][] = [
  ["give", "gift", "donate", "donation", "donor", "contribute", "contribution"],
  ["kid", "child", "children", "student", "son", "daughter"],
  ["tutor", "tutoring", "provider", "lesson", "session"],
  ["qualify", "eligible", "eligibility", "requirement"],
  ["income", "earn", "earnings"],
  ["claim", "file", "return"],
  ["deadline", "date", "start", "begin"],
  ["cost", "price", "free", "pay", "fee"],
  ["overhead", "salary", "expense", "admin"],
  ["state", "jersey", "connecticut", "resident"],
  ["refund", "refundable", "nonrefundable"],
  ["employer", "payroll", "company", "match", "work", "job", "workplace"],
  ["deduction", "deduct", "itemize"],
  ["nyc", "york", "city", "borough"],
  ["apply", "application", "sign"],
  ["choose", "pick", "select", "designate"],
  ["appeal", "reconsider", "reconsideration"],
];

export function stem(w: string) {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith("es") && /(ch|sh|x|ss)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

export const words = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").split(/[^a-z0-9$]+/).filter(Boolean);

const GROUPS = SYNONYMS.map((g) => g.map(stem));

// Each query term becomes the set of stems that count as a hit for it.
export function queryTerms(q: string): string[][] {
  const ws = words(q);
  const terms = ws.filter((w) => !STOP.has(w));
  // What was typed matches as a prefix (so "qual" finds "qualify"); added synonyms ("=word") must match whole.
  return (terms.length ? terms : ws).map((w) => {
    const s = stem(w);
    const alts = new Set([s]);
    for (const g of GROUPS) if (g.includes(s)) g.forEach((x) => x !== s && alts.add("=" + x));
    return [...alts];
  });
}

// A word matches a term if it starts with one of the term's stems (so "qual" finds "qualify").
// Short terms need an exact match, so "a" or "in" don't match everything.
const wordHits = (word: string, alts: string[]) => {
  const w = stem(word);
  return alts.some((a) => (a[0] === "=" ? w === a.slice(1) : a.length < 3 ? w === a : w.startsWith(a)));
};

export function score(terms: string[][], title: string, body: string): { all: boolean; hits: number; score: number } {
  const tw = words(title);
  const bw = words(body);
  let hits = 0, sc = 0;
  // Words the reader typed count more than their synonyms, and titles more than body text.
  for (const alts of terms) {
    const typed = [alts[0]];
    const pts = tw.some((w) => wordHits(w, typed)) ? 4 : tw.some((w) => wordHits(w, alts)) ? 2 : bw.some((w) => wordHits(w, typed)) ? 1 : bw.some((w) => wordHits(w, alts)) ? 0.5 : 0;
    if (pts) { hits++; sc += pts; }
  }
  return { all: hits === terms.length, hits, score: sc };
}

// Splits text into pieces, marking the words that match the query.
export function highlight(text: string, terms: string[][]): { t: string; hit: boolean }[] {
  if (!terms.length) return [{ t: text, hit: false }];
  return text.split(/([A-Za-z0-9$À-ÿ’']+)/).filter((p) => p !== "").map((p) => {
    const w = words(p)[0];
    return { t: p, hit: !!w && terms.some((alts) => wordHits(w, alts)) };
  });
}

// A short excerpt around the first matching word.
export function excerpt(text: string, terms: string[][], len = 170) {
  const pieces = text.split(/(\s+)/);
  let at = 0, pos = 0;
  for (const p of pieces) {
    const w = words(p)[0];
    if (w && terms.some((alts) => wordHits(w, alts))) { at = pos; break; }
    pos += p.length;
  }
  const start = Math.max(0, at - 50);
  const cut = text.slice(start, start + len);
  return (start > 0 ? "…" + cut.replace(/^\S*\s/, "") : cut) + (start + len < text.length ? "…" : "");
}
