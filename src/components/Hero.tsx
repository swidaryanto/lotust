import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import HomeShowcase from './HomeShowcase';
import { useOnceVisible } from './useOnceVisible';
import './Hero.css';

interface HeroProps {
  onPageChange?: (page: string | null) => void;
}

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#resume', label: 'Resume' },
  { href: '#contact', label: 'Contact' },
];

const FOOTER_LINKS = [
  {
    href: 'https://www.linkedin.com/in/mseptianwidaryanto/',
    label: 'LinkedIn',
  },
  { href: 'https://github.com/swidaryanto', label: 'GitHub' },
  { href: 'mailto:septianwidaryanto@gmail.com', label: 'Email' },
];

const rowStyle = (index: number): CSSProperties => ({
  ['--i' as string]: index,
});

function HeroLandscape() {
  const imgRef = useRef<HTMLImageElement>(null);
  const [sharp, setSharp] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const markSharp = () => setSharp(true);
    if (img.complete && img.naturalWidth > 0) {
      markSharp();
      return;
    }

    img.addEventListener('load', markSharp);
    img.addEventListener('error', markSharp);
    return () => {
      img.removeEventListener('load', markSharp);
      img.removeEventListener('error', markSharp);
    };
  }, []);

  return (
    <img
      ref={imgRef}
      className={sharp ? 'hero-photo is-sharp' : 'hero-photo'}
      src="/hero/ghibli-coast.png"
      alt=""
      width={1672}
      height={941}
      decoding="async"
      fetchPriority="high"
    />
  );
}

function Reveal({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useOnceVisible<HTMLDivElement>();
  const classes = className ? `reveal ${className}` : 'reveal';
  return (
    <div ref={ref} className={classes}>
      {children}
    </div>
  );
}

export default function Hero({ onPageChange }: HeroProps) {
  const experienceRef = useOnceVisible<HTMLDivElement>();

  return (
    <div className="office-home" id="top">
      <header className="office-nav">
        <a className="office-wordmark" href="#top">
          Septian Widaryanto
        </a>
        <nav className="office-nav-links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="main-content">
        <section className="hero" aria-label="Introduction">
          <HeroLandscape />
          <div className="hero-spacer" />
          <div className="hero-scrim">
            <div className="hero-type">
              <h1 className="hero-title">
                Senior Product
                <br />
                Designer
              </h1>
              <p className="hero-kicker">AI-Native</p>
            </div>
          </div>
        </section>

        <Reveal className="intro">
          <p className="intro-pitch">
            I design flows and interfaces from research to polished UI, and use AI to prototype faster without skipping craft.
          </p>
          <p className="intro-bridge">
            At Hypefast I lead product design for internal platforms and D2C brand websites. Details live in the work below and on my resume.
          </p>
        </Reveal>

        <HomeShowcase onPageChange={onPageChange} />

        <section className="about-section" id="resume" aria-label="About and experience">
          <Reveal className="about-col">
            <h2 className="section-label">About</h2>
            <div className="about-copy">
              <p>Based in Bekasi, Indonesia.</p>
              <p>Master&apos;s in Management (Digital Business Strategy), Universitas Telkom.</p>
              <p>B.Eng Informatics, Institut Teknologi Telkom Purwokerto.</p>
            </div>
          </Reveal>

          <div className="experience" ref={experienceRef}>
            <h2 className="section-label">Experience</h2>
            <div className="experience-list">
              <article className="role">
                <div className="role-line reveal-row" style={rowStyle(0)}>
                  <p className="role-title">Senior Product Designer · Hypefast</p>
                  <p className="role-date">May 2025 to Present</p>
                </div>
                <p className="role-copy reveal-row" style={rowStyle(1)}>
                  Led design of Melaka Internal Platform with Figma and Claude Code.
                </p>
                <p className="role-copy reveal-row" style={rowStyle(2)}>
                  Built the Brands dashboard in Apps Script so duplicate rows surface in seconds instead of after a 10 minute sheet load.
                </p>
                <p className="role-copy reveal-row" style={rowStyle(3)}>
                  Shipped three mobile responsive D2C brand websites from zero to launch.
                </p>
              </article>

              <article className="role">
                <div className="role-line reveal-row" style={rowStyle(4)}>
                  <p className="role-title">Product Designer II · Hypefast</p>
                  <p className="role-date">Aug 2022 to May 2025</p>
                </div>
                <p className="role-copy reveal-group">
                  Designed D2C brand systems and internal tools. Established Merchanto, the Hypefast design system.
                </p>
              </article>

              <article className="role reveal-group">
                <div className="role-line">
                  <p className="role-title">Product Designer · PasarPolis</p>
                  <p className="role-date">Earlier</p>
                </div>
                <p className="role-copy">
                  Designed for 60k+ insurance agents across insurtech workflows.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="office-footer" id="contact">
        <Reveal className="office-footer-inner">
          <p className="office-footer-mark">widaryanto.com</p>
          <nav className="office-footer-links" aria-label="Contact">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </Reveal>
      </footer>
    </div>
  );
}
