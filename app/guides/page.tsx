import { GuideIndex } from "@/components/GuideView";
import { languageAlternates, SETS } from "@/lib/guides";

export const metadata = {
  title: { absolute: SETS.en.indexTitle },
  description: SETS.en.indexDescription,
  alternates: { canonical: "/guides", languages: languageAlternates() },
};

export default function Guides() {
  return <GuideIndex lang="en" />;
}
