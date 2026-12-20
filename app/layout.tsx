import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import "./globals.css";
import { Footer, Header, StatusBanner } from "@/components/SiteChrome";
import { org, siteUrl } from "@/lib/config";


const description =
  "A New York nonprofit funding tutoring for public school students. Give up to $1,700 and you may claim it back as a federal tax credit.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${org.name} | Tutoring scholarships for New York students`, template: `%s | ${org.name}` },
  description,
  openGraph: {
    title: `${org.name} | Tutoring scholarships for New York students`,
    description,
    siteName: org.name,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: org.name, description },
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
