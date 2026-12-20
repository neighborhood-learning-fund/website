import type { Metadata } from "next";
import "./globals.css";
import { Footer, Header, StatusBanner } from "@/components/SiteChrome";
import { org } from "@/lib/config";

export const metadata: Metadata = {
  title: `${org.name} — Tutoring scholarships for New York students`,
  description:
    "A New York nonprofit funding tutoring for public school students. Give up to $1,700 and you may claim it back as a federal tax credit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StatusBanner />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
