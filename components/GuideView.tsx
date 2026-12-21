import Link from "next/link";
import { Fragment } from "react";
import { boroughLabel, guidePath, LANG_LABEL, LANGS, SETS, type Guide, type Lang } from "@/lib/guides";
import { listApprovedProviders } from "@/lib/providers";
import { siteUrl } from "@/lib/config";
import { GUIDE_FAQ_ANCHOR, GUIDE_UPDATED, sectionAnchor } from "@/lib/guides/types";

// Turns "[label](/path)" inside guide text into links.
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!m) return <Fragment key={i}>{part}</Fragment>;
        return m[2].startsWith("/") ? <Link key={i} href={m[2]}>{m[1]}</Link> : <a key={i} href={m[2]}>{m[1]}</a>;
      })}
    </>
  );
}

const ld = (o: unknown) => ({ __html: JSON.stringify(o).replace(/</g, "\\u003c") });
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

function LangSwitch({ lang, slug }: { lang: Lang; slug?: string }) {
  return (
    <nav className="lang-switch" aria-label="Language">
      {LANGS.map((l) =>
        l === lang ? <span key={l} aria-current="true">{LANG_LABEL[l]}</span> : <Link key={l} href={guidePath(l, slug)} hrefLang={l === "zh" ? "zh-Hans" : l} lang={l === "zh" ? "zh-Hans" : l}>{LANG_LABEL[l]}</Link>,
      )}
    </nav>
  );
}

export async function GuideArticle({ lang, guide }: { lang: Lang; guide: Guide }) {
  const set = SETS[lang];
  const url = `${siteUrl()}${guidePath(lang, guide.slug)}`;
  let providerLine: string | null = null;
  if (guide.borough) {
    const n = (await listApprovedProviders()).filter((p) => p.borough === guide.borough && p.accepting_students).length;
    providerLine = set.providersLine(n, boroughLabel(lang, guide.borough));
  }
  const related = set.guides.filter((g) => g.audience === guide.audience && g.slug !== guide.slug && !(g.borough && guide.borough)).slice(0, 4);
  const cta = guide.audience === "donor" ? set.donorCta : set.familyCta;
  const ctaHref = guide.audience === "donor" ? "/donate" : "/families";

  const graph = [
    {
      "@type": "Article",
      headline: guide.h1,
      description: guide.description,
      inLanguage: set.htmlLang,
      dateModified: GUIDE_UPDATED,
      datePublished: GUIDE_UPDATED,
      mainEntityOfPage: url,
      author: { "@id": `${siteUrl()}/#org` },
      publisher: { "@id": `${siteUrl()}/#org` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: set.indexH1, item: `${siteUrl()}${guidePath(lang)}` },
        { "@type": "ListItem", position: 2, name: guide.h1, item: url },
      ],
    },
    ...(guide.faqs?.length
      ? [{ "@type": "FAQPage", mainEntity: guide.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })) }]
      : []),
  ];

  return (
    <section className="section guide" lang={set.htmlLang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld({ "@context": "https://schema.org", "@graph": graph })} />
      <div className="wrap narrow">
        <div className="guide-top">
          <nav className="crumbs" aria-label="Breadcrumb"><Link href={guidePath(lang)}>{set.indexH1}</Link></nav>
          <LangSwitch lang={lang} slug={guide.slug} />
        </div>
        <h1 className="page-title">{guide.h1}</h1>
        <p className="muted small">{set.updated}</p>
        <p className="lede"><Rich text={guide.intro} /></p>
        {providerLine && <p className="callout"><Rich text={providerLine} /></p>}
        {guide.sections.map((s) => (
          <div key={s.h} className="guide-section" id={lang === "en" ? sectionAnchor(s.h) : undefined}>
            <h2>{s.h}</h2>
            {s.p?.map((t, i) => <p key={i}><Rich text={t} /></p>)}
            {s.ul && <ul>{s.ul.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>}
            {s.ol && <ol>{s.ol.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ol>}
          </div>
        ))}
        {guide.faqs?.length ? (
          <div className="guide-section" id={GUIDE_FAQ_ANCHOR}>
            <h2>{set.faqHeading}</h2>
            <div className="faq">
              {guide.faqs.map((f) => (
                <details key={f.q}><summary>{f.q}</summary><p><Rich text={f.a} /></p></details>
              ))}
            </div>
          </div>
        ) : null}
        {guide.audience === "donor" && <p className="small muted">{set.notAdvice}</p>}
        <div className="guide-cta">
          <div><h2>{cta.h}</h2><p>{cta.p}</p></div>
          <Link href={ctaHref} className="btn dark">{cta.button}</Link>
        </div>
        {related.length > 0 && (
          <div className="guide-section">
            <h2>{set.related}</h2>
            <ul className="guide-links">
              {related.map((g) => <li key={g.slug}><Link href={guidePath(lang, g.slug)}>{g.h1}</Link></li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

export function GuideIndex({ lang }: { lang: Lang }) {
  const set = SETS[lang];
  const group = (audience: "donor" | "family") => set.guides.filter((g) => g.audience === audience);
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: set.guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl()}${guidePath(lang, g.slug)}`, name: g.h1 })),
  };
  return (
    <section className="section guide" lang={set.htmlLang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(list)} />
      <div className="wrap narrow">
        <div className="guide-top"><span /><LangSwitch lang={lang} /></div>
        <h1 className="page-title">{set.indexH1}</h1>
        <p className="lede">{set.indexIntro}</p>
        {(["donor", "family"] as const).map((a) => (
          <div key={a} className="guide-section">
            <h2>{a === "donor" ? set.donorHeading : set.familyHeading}</h2>
            <ul className="guide-cards">
              {group(a).map((g) => (
                <li key={g.slug}><Link href={guidePath(lang, g.slug)}><strong>{g.h1}</strong><span>{g.description}</span></Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
