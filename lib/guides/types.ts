// Search guides. Each guide exists in English, Spanish and Simplified Chinese under the same slug.
// Text may contain [label](/path) links, which the page turns into real links.

export type Lang = "en" | "es" | "zh";
export const LANGS: Lang[] = ["en", "es", "zh"];

export type Section = { h: string; p?: string[]; ul?: string[]; ol?: string[] };

export type Guide = {
  slug: string;
  audience: "donor" | "family";
  borough?: "Manhattan" | "Brooklyn" | "Queens" | "Bronx" | "Staten Island";
  title: string; // <title> and search result headline, about 60 characters
  description: string; // search snippet, about 150 characters
  h1: string;
  intro: string;
  sections: Section[];
  faqs?: { q: string; a: string }[];
};

export type GuideSet = {
  lang: Lang;
  htmlLang: string;
  indexTitle: string;
  indexDescription: string;
  indexH1: string;
  indexIntro: string;
  donorHeading: string;
  familyHeading: string;
  updated: string;
  notAdvice: string;
  faqHeading: string;
  related: string;
  donorCta: { h: string; p: string; button: string };
  familyCta: { h: string; p: string; button: string };
  providersLine: (n: number, borough: string) => string;
  guides: Guide[];
};

export const GUIDE_UPDATED = "2026-12-20";

export function guidePath(lang: Lang, slug?: string) {
  const base = lang === "en" ? "/guides" : `/${lang}/guides`;
  return slug ? `${base}/${slug}` : base;
}

// Stable id for a guide section heading, used for links like /guides/form-8525#how-to-fill-it-in.
export function sectionAnchor(heading: string) {
  return heading.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";
}
export const GUIDE_FAQ_ANCHOR = "questions";
