import Link from "next/link";
import { LogoMark, Wordmark } from "./Logo";
import { nyDisclosure, org, orgStatus, socials } from "@/lib/config";

export function StatusBanner() {
  if (orgStatus() === "approved") {
    return (
      <div className="banner">
        <div className="wrap">
          {org.name} is an approved New York scholarship granting organization for 2027.{" "}
          <Link href="/donate">Give today</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="banner">
      <div className="wrap">
        We have applied to join New York&apos;s 2027 list of approved scholarship granting organizations. Donations
        open once the state publishes its list. <Link href="/donate">Get notified</Link>
      </div>
    </div>
  );
}

export function Header() {
  return (
    <header className="header">
      <div className="wrap">
        <Link href="/" className="brand" aria-label={`${org.name} home`}>
          <LogoMark size={44} />
          <Wordmark />
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/families">For families</Link>
          <Link href="/tutors">Find a tutor</Link>
          <Link href="/providers">For tutors</Link>
          <Link href="/about">About</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/donate" className="btn">Give</Link>
        </nav>
        <details className="menu">
          <summary aria-label="Open menu">Menu</summary>
          <nav className="menu-panel" aria-label="Main">
            <Link href="/families">For families</Link>
            <Link href="/tutors">Find a tutor</Link>
            <Link href="/providers">For tutors</Link>
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/donate" className="btn">Give</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand" aria-label={`${org.name} home`}>
              <LogoMark size={44} />
              <Wordmark light />
            </Link>
            <p>{org.tagline}</p>
            <p>
              {!org.address.startsWith("[") && (
                <>
                  {org.address}
                  <br />
                </>
              )}
              <a href={`mailto:${org.email}`}>{org.email}</a>
            </p>
            {socials.some((x) => x.url) && (
              <p className="social-links">
                {socials.filter((x) => x.url).map((x) => (
                  <a key={x.name} href={x.url} rel="me noopener" target="_blank">{x.name}</a>
                ))}
              </p>
            )}
          </div>
          <div>
            <h4>Get involved</h4>
            <ul>
              <li><Link href="/donate">Give</Link></li>
              <li><Link href="/families">Apply for tutoring</Link></li>
              <li><Link href="/tutors">Find a tutor</Link></li>
              <li><Link href="/providers">Become a provider</Link></li>
              <li><Link href="/schools">For schools and PTAs</Link></li>
              <li><Link href="/guides/payroll-giving-scholarship-tax-credit">For employers</Link></li>
            </ul>
          </div>
          <div>
            <h4>Learn more</h4>
            <ul>
              <li><Link href="/about">About and finances</Link></li>
              <li><Link href="/faq">Frequently asked questions</Link></li>
              <li><Link href="/guides">Guides</Link></li>
              <li><Link href="/es/guides" lang="es">Guías en español</Link></li>
              <li><Link href="/zh/guides" lang="zh-Hans">中文指南</Link></li>
              <li><a href={`mailto:${org.email}`}>Contact us</a></li>
            </ul>
          </div>
        </div>
        <div className="legal">
          <p>
            {org.legalName} is an independent New York not-for-profit corporation. It is not a government agency.
            EIN {org.ein}. 501(c)(3) status {orgStatus() === "approved" ? "recognized by the IRS" : "applied for"}.
          </p>
          <p>{nyDisclosure}</p>
          <p className="legal-links">
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of use</Link>
          </p>
          <p>
            Contributions may qualify for the Federal Scholarship Tax Credit (Internal Revenue Code §25F), limited to
            ${org.creditCap.toLocaleString()} per taxpayer and to your federal income tax liability. Gifts cannot be
            designated for a particular student. Consult your tax advisor.
          </p>
        </div>
      </div>
    </footer>
  );
}
