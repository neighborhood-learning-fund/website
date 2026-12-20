import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["", 1, "weekly"],
    ["/donate", 0.9, "weekly"],
    ["/families", 0.9, "weekly"],
    ["/faq", 0.8, "monthly"],
    ["/tutors", 0.7, "weekly"],
    ["/providers", 0.6, "monthly"],
    ["/providers/apply", 0.4, "monthly"],
    ["/families/apply", 0.5, "monthly"],
    ["/about", 0.6, "monthly"],
  ];
  return pages.map(([path, priority, changeFrequency]) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency, priority }));
}
