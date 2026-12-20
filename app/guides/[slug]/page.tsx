import { notFound } from "next/navigation";
import { GuideArticle } from "@/components/GuideView";
import { getGuide, guidePath, languageAlternates, SETS } from "@/lib/guides";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return SETS.en.guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = getGuide("en", slug);
  if (!g) return {};
  return {
    title: { absolute: g.title },
    description: g.description,
    alternates: { canonical: guidePath("en", slug), languages: languageAlternates(slug) },
    openGraph: { title: g.title, description: g.description, type: "article", locale: "en_US" },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = getGuide("en", slug);
  if (!g) notFound();
  return <GuideArticle lang="en" guide={g} />;
}
