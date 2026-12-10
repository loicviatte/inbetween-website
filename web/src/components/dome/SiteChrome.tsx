import Image from "next/image";
import Link from "next/link";
import { footer, nav } from "@/content/home";
import { ContactButton } from "./DomeShell";

// Official lockup, never redrawn or recoloured. 3389 × 463.
const LOGO = { src: "/images/logo-lockup-white.png", width: 3389, height: 463 };

/**
 * Top menu. On the home it is sticky and its logo and CTA go back to #top.
 * On other pages (variant "page") the links point at the home's anchors and the
 * CTA becomes "Home".
 */
export function SiteNav({ variant = "home" }: { variant?: "home" | "page" }) {
  const home = variant === "home";
  const base = home ? "" : "/";
  return (
    <header className={`navb ${home ? "" : "is-static"}`}>
      <div className="wb-wrap">
        <Link href={home ? "#top" : "/"} className="nav-logo" aria-label="InBetween, home">
          <Image src={LOGO.src} alt="" width={LOGO.width} height={LOGO.height} preload sizes="200px" />
        </Link>
        <nav className="wb-nav-links" aria-label="Main">
          {nav.links.map((l) => (
            <Link key={l.href} href={`${base}${l.href}`}>
              {l.label}
            </Link>
          ))}
          <ContactButton />
        </nav>
        <Link href={home ? "#top" : "/"} className="wb-gold nav-cta">
          {home ? nav.cta : nav.home}
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="wb-footer">
      <div className="wb-wrap">
        <div className="wb-hair" />
        <div className="wb-foot">
          <div className="wb-foot-brand">
            <Image src={LOGO.src} alt="InBetween" width={LOGO.width} height={LOGO.height} sizes="160px" />
            <span className="wb-foot-tag">{footer.tagline}</span>
          </div>
          <nav aria-label="Footer">
            <ContactButton />
            {footer.links.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
            <a href={footer.instagram} aria-label="Instagram" rel="noopener noreferrer" target="_blank">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
              </svg>
            </a>
            <a href={footer.linkedin} aria-label="LinkedIn" rel="noopener noreferrer" target="_blank">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
                <path d="M8 11v6M8 7.8v.4M12 17v-6M12 13.5c0-1.4 1-2.5 2.3-2.5S16.5 12 16.5 13.5V17" />
              </svg>
            </a>
          </nav>
        </div>
        <span className="wb-copy">{footer.copyright}</span>
      </div>
    </footer>
  );
}
