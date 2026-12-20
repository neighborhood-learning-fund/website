import { en } from "./en";
import { es } from "./es";
import { zh } from "./zh";
import type { Guide, GuideSet, Lang } from "./types";
import { guidePath, LANGS } from "./types";

export const SETS: Record<Lang, GuideSet> = { en, es, zh };
export { guidePath, LANGS };
export type { Guide, GuideSet, Lang };

export function getGuide(lang: Lang, slug: string): Guide | undefined {
  return SETS[lang].guides.find((g) => g.slug === slug);
}

const BOROUGH: Record<Lang, Record<string, string>> = {
  en: { Manhattan: "Manhattan", Brooklyn: "Brooklyn", Queens: "Queens", Bronx: "the Bronx", "Staten Island": "Staten Island" },
  es: { Manhattan: "Manhattan", Brooklyn: "Brooklyn", Queens: "Queens", Bronx: "el Bronx", "Staten Island": "Staten Island" },
  zh: { Manhattan: "曼哈顿", Brooklyn: "布鲁克林", Queens: "皇后区", Bronx: "布朗克斯", "Staten Island": "史泰登岛" },
};
export const boroughLabel = (lang: Lang, b: string) => BOROUGH[lang][b] ?? b;

export const LANG_LABEL: Record<Lang, string> = { en: "English", es: "Español", zh: "中文" };
export const HREFLANG: Record<Lang, string> = { en: "en", es: "es", zh: "zh-Hans" };

export function languageAlternates(slug?: string) {
  const out: Record<string, string> = {};
  for (const l of LANGS) out[HREFLANG[l]] = guidePath(l, slug);
  out["x-default"] = guidePath("en", slug);
  return out;
}
