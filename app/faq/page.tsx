import { FAQ } from "@/lib/faq";
import { SETS } from "@/lib/guides";
import { guideDocs } from "@/lib/search";
import { FaqSearch } from "@/components/FaqSearch";

export const metadata = {
  title: "FAQ",
  description: "How the federal scholarship tax credit (Section 25F, the Education Freedom Tax Credit) works in New York: who can give, how to claim it, who qualifies, and how tutoring scholarships are awarded.",
  alternates: { canonical: "/faq" },
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Faq() {
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <div className="wrap narrow">
        <div className="eyebrow">FAQ</div>
        <h1>Frequently asked questions</h1>
        <FaqSearch faqs={FAQ} guides={guideDocs(SETS.en.guides)} />
      </div>
    </section>
  );
}
