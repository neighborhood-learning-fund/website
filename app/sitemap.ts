import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { guidePath, HREFLANG, LANGS, SETS } from "@/lib/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["", 1, "weekly"],
    ["/donate", 0.9, "weekly"],
    ["/families", 0.9, "weekly"],
    ["/faq", 0.8, "monthly"],
    ["/tutors", 0.7, "weekly"],
    ["/providers", 0.6, "monthly"],
    ["/schools", 0.6, "monthly"],
    ["/providers/apply", 0.4, "monthly"],
    ["/families/apply", 0.5, "monthly"],
    ["/about", 0.6, "monthly"],
    ["/privacy", 0.2, "yearly"],
    ["/terms", 0.2, "yearly"],
  ];
  const main: MetadataRoute.Sitemap = pages.map(([path, priority, changeFrequency]) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency, priority }));
  const alts = (slug?: string) => ({ languages: Object.fromEntries(LANGS.map((l) => [HREFLANG[l], `${base}${guidePath(l, slug)}`])) });
  const guides: MetadataRoute.Sitemap = LANGS.flatMap((l) => [
    { url: `${base}${guidePath(l)}`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly" as const, priority: 0.7, alternates: alts() },
    ...SETS[l].guides.map((g) => ({ url: `${base}${guidePath(l, g.slug)}`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly" as const, priority: 0.7, alternates: alts(g.slug) })),
  ]);
  return [...main, ...guides];
}
