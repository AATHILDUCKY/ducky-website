'use client';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, ArrowUpRight, ArrowUp } from 'lucide-react';
import profile from '@/content/site.json';
import icons from '@/content/theme-icons.json';
import { StartupFeature } from './startup-feature';
function Brand() {
  return (
    <span className="signature-brand brand-art">
      <img
        className="brand-duck"
        src="/brand/aathil-ducky-icon.webp"
        alt=""
        width={48}
        height={48}
      />
      <span className="signature-wordmark brand-wordmark">
        <span>AATHIL</span>
        <span>
          DUCKY<span className="signature-dot">.</span>
        </span>
      </span>
    </span>
  );
}
export function ThemeFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const page = pathname === '/' ? 'home' : pathname.split('/')[1];
  const active = (href: string) => pathname === href || pathname.startsWith(href + '/');
  return (
    <div className="reference-site public-site" data-page={page} id="top">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div dangerouslySetInnerHTML={{ __html: icons.html }} />
      <header className="site-header">
        <div className="container header-inner">
          <a href="/" className="brand" aria-label="Aathil Ducky home">
            <Brand />
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            {profile.navigation.map((x) => (
              <a key={x.href} href={x.href} aria-current={active(x.href) ? 'page' : undefined}>
                {x.label}
              </a>
            ))}
          </nav>
          <a className="header-contact" href="/contact">
            Let’s talk security
            <ArrowUpRight className="icon" aria-hidden="true" />
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-controls="mobile-nav"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="icon" /> : <Menu className="icon" />}
          </button>
        </div>
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation" hidden={!open}>
          {profile.navigation.map((x) => (
            <a
              key={x.href}
              href={x.href}
              aria-current={active(x.href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {x.label}
              <ArrowUpRight className="icon" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </header>
      {children}
      <StartupFeature />
      <footer className="site-footer container">
        <div className="footer-statement" aria-hidden="true">
          <span>STAY</span>
          <span>CURIOUS.</span>
          <ArrowUpRight className="icon" />
        </div>
        <div className="footer-inner">
          <div>
            <a className="brand" href="/" aria-label="Aathil Ducky home">
              <Brand />
            </a>
            <p>
              © {new Date().getFullYear()} Aathil Ahamed.
              <br />
              Security Engineer at Welford Systems.
            </p>
          </div>
          <nav className="footer-pages" aria-label="Footer navigation">
            <a href="/">Home</a>
            {profile.navigation.map((x) => (
              <a key={x.href} href={x.href}>
                {x.label}
              </a>
            ))}
          </nav>
          <a className="footer-top" href="#top">
            Back to top
            <ArrowUp className="icon" aria-hidden="true" />
          </a>
        </div>
        <div className="static-agent-links">
          <a href="/llms.txt">For AI agents</a>
          <a href="/data/site.json">Public data</a>
          <a className="footer-startup-link" href={profile.startup.url}>
            My startup · {profile.startup.name}
          </a>
        </div>
      </footer>
    </div>
  );
}
