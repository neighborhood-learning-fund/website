import { notFound } from "next/navigation";
import { GuideIndex } from "@/components/GuideView";
import { guidePath, languageAlternates, SETS, type Lang } from "@/lib/guides";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: "es" }, { lang: "zh" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const set = SETS[lang as Lang];
  if (!set || lang === "en") return {};
  return {
    title: { absolute: set.indexTitle },
    description: set.indexDescription,
    alternates: { canonical: guidePath(lang as Lang), languages: languageAlternates() },
    openGraph: { title: set.indexTitle, description: set.indexDescription, locale: lang === "es" ? "es_US" : "zh_CN" },
  };
}

export default async function LangGuides({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "zh") notFound();
  return <GuideIndex lang={lang} />;
}
