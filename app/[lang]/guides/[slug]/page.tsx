import { notFound } from "next/navigation";
import { GuideArticle } from "@/components/GuideView";
import { getGuide, guidePath, languageAlternates, SETS, type Lang } from "@/lib/guides";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return (["es", "zh"] as const).flatMap((lang) => SETS[lang].guides.map((g) => ({ lang, slug: g.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const g = getGuide(lang as Lang, slug);
  if (!g) return {};
  return {
    title: { absolute: g.title },
    description: g.description,
    alternates: { canonical: guidePath(lang as Lang, slug), languages: languageAlternates(slug) },
    openGraph: { title: g.title, description: g.description, type: "article", locale: lang === "es" ? "es_US" : "zh_CN" },
  };
}

export default async function LangGuidePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (lang !== "es" && lang !== "zh") notFound();
  const g = getGuide(lang, slug);
  if (!g) notFound();
  return <GuideArticle lang={lang} guide={g} />;
}
