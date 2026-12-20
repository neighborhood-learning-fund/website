import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import "./globals.css";
import { Footer, Header, StatusBanner } from "@/components/SiteChrome";
import { org, siteUrl, socials } from "@/lib/config";


const headline = `${org.headlineLead} ${org.headlineHighlight}`;
const description = `${headline} ${org.pitch} A New York nonprofit funding tutoring for NYC K–12 students.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `NYC Tutoring Scholarships & $1,700 Tax Credit | ${org.name}`, template: `%s | ${org.name}` },
  // Google Search Console ownership (neighborhoodlearningfund@gmail.com). Not a secret.
  verification: { google: "CUWZPo5Imn_tHKqP_vCGMB1quBtLm7DinxjMEYjukYg" },
  description,
  openGraph: {
    title: headline,
    description,
    siteName: org.name,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: headline, description },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": `${siteUrl()}/#org`,
      name: org.legalName,
      alternateName: org.name,
      url: siteUrl(),
      logo: `${siteUrl()}/logo-512.png`,
      email: org.email,
      description: "A New York nonprofit scholarship granting organization that turns the $1,700 federal scholarship tax credit into tutoring scholarships for NYC public school students.",
      areaServed: { "@type": "City", name: "New York City" },
      sameAs: socials.filter((s) => s.url).map((s) => s.url),
      knowsAbout: ["Federal Scholarship Tax Credit", "Education Freedom Tax Credit", "Section 25F", "Tutoring scholarships"],
    },
    { "@type": "WebSite", "@id": `${siteUrl()}/#site`, url: siteUrl(), name: org.name, publisher: { "@id": `${siteUrl()}/#org` } },
  ],
};

export const viewport: Viewport = { themeColor: "#38b6ff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <a href="#main" className="skip">Skip to content</a>
        <div className="rainbow" aria-hidden="true" />
        <StatusBanner />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
