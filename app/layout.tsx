import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import "./globals.css";
import { Footer, Header, StatusBanner } from "@/components/SiteChrome";
import { org, siteUrl } from "@/lib/config";


const headline = `${org.headlineLead} ${org.headlineHighlight}`;
const description = `${headline} ${org.pitch} A New York nonprofit funding tutoring for NYC K–12 students.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${org.name} | ${headline}`, template: `%s | ${org.name}` },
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

export const viewport: Viewport = { themeColor: "#38b6ff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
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
