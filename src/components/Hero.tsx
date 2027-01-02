import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import BrimInline from './BrimInline'
import { track } from '../analytics';
import HomeShowcase from './HomeShowcase';
import { useOnceVisible } from './useOnceVisible';
import './Hero.css';

interface HeroProps {
  onPageChange?: (page: string | null) => void;
}

const LAB_URL = 'https://lab.widaryanto.com';

const NAV_LINKS: { href: string; label: string; external?: boolean }[] = [
  { href: '#work', label: 'Work' },
  { href: LAB_URL, label: 'Lab ↗', external: true },
  { href: '#resume', label: 'Resume' },
  { href: '#contact', label: 'Contact' },
];

const FOOTER_LINKS = [
  { href: 'https://x.com/mseptianw', label: 'X' },
  { href: 'https://github.com/swidaryanto', label: 'GitHub' },
  { href: 'mailto:septianwidaryanto@gmail.com', label: 'Email' },
];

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

// Motion values studied from Vaul (github.com/emilkowalski/vaul), Emil Kowalski's drawer.
const DRAWER_MS = 500; // mimics the iOS sheet
const DRAWER_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const VELOCITY_THRESHOLD = 0.4; // px per ms: a quick flick closes it
const CLOSE_THRESHOLD = 0.25; // or drag it down a quarter of its height

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useResumeDrawer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const openResume = useCallback(() => {
    const dialog = dialogRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !sheet || dialog.open) return;
    track('resume_opened');
    closing.current = false;
    sheet.style.transition = '';
    sheet.style.transform = '';
    dialog.style.setProperty('--overlay-opacity', '1');
    dialog.showModal();
    // Focus the sheet, not the Close button, so no focus ring flashes on open
    sheet.focus({ preventScroll: true });
  }, []);

  const closeResume = useCallback(() => {
    const dialog = dialogRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !sheet || !dialog.open || closing.current) return;
    closing.current = true;
    const duration = prefersReducedMotion() ? 0 : DRAWER_MS;
    sheet.style.transition = duration ? `transform ${duration}ms ${DRAWER_EASE}` : 'none';
    sheet.style.transform = 'translate3d(0, 100%, 0)';
    dialog.style.setProperty('--overlay-opacity', '0');
    window.setTimeout(() => {
      dialog.close();
      closing.current = false;
    }, duration);
  }, []);

  // Old links to /#resume still open the drawer.
  useEffect(() => {
    if (window.location.hash === '#resume') openResume();
  }, [openResume]);

  return { dialogRef, sheetRef, openResume, closeResume };
}

function ResumeDrawer({
  dialogRef,
  sheetRef,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement>;
  sheetRef: RefObject<HTMLDivElement>;
  onClose: () => void;
}) {
  const drag = useRef<{ startY: number; startTime: number; y: number; active: boolean } | null>(null);

  const setOffset = (y: number) => {
    const sheet = sheetRef.current;
    const dialog = dialogRef.current;
    if (!sheet || !dialog) return;
    sheet.style.transform = `translate3d(0, ${y}px, 0)`;
    const progress = Math.max(0, y) / sheet.offsetHeight;
    dialog.style.setProperty('--overlay-opacity', String(1 - progress));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, a')) return;
    drag.current = { startY: event.clientY, startTime: performance.now(), y: 0, active: false };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const sheet = sheetRef.current;
    if (!state || !sheet) return;
    const dy = event.clientY - state.startY;
    if (!state.active) {
      if (Math.abs(dy) < 4) return; // ignore tiny jitters so taps stay taps
      state.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      sheet.style.transition = 'none';
      dialogRef.current?.setAttribute('data-dragging', '');
    }
    // Pulling up past the top meets resistance: the further you pull, the less it moves.
    state.y = dy >= 0 ? dy : -16 * Math.log1p(-dy / 16);
    setOffset(state.y);
  };

  const onPointerEnd = () => {
    const state = drag.current;
    const sheet = sheetRef.current;
    drag.current = null;
    if (!state?.active || !sheet) return;
    dialogRef.current?.removeAttribute('data-dragging');
    const velocity = Math.abs(state.y) / (performance.now() - state.startTime);
    const farEnough = state.y >= sheet.offsetHeight * CLOSE_THRESHOLD;
    if (state.y > 0 && (velocity > VELOCITY_THRESHOLD || farEnough)) {
      onClose();
      return;
    }
    sheet.style.transition = `transform ${DRAWER_MS}ms ${DRAWER_EASE}`;
    setOffset(0);
  };

  return (
    <dialog
      ref={dialogRef}
      className="resume-drawer"
      aria-labelledby="resume-drawer-title"
      onCancel={(event) => {
        // Esc key: slide down instead of vanishing.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the dimmed backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="resume-sheet" ref={sheetRef} tabIndex={-1}>
        <div
          className="resume-head"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <div className="resume-handle" aria-hidden="true" />
          <div className="resume-head-row">
            <h2 id="resume-drawer-title" className="section-label">Experience</h2>
            <button type="button" className="resume-close" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="resume-body">
          <div className="experience-list">
            <article className="role">
              <div className="role-line">
                <p className="role-title">Senior Product Designer · Hypefast</p>
                <p className="role-date">May 2025 to Present</p>
              </div>
              <p className="role-copy">
                Designed and built the Melaka Internal Platform with Figma and Claude Code, cutting about $4,000 a year in third-party tooling.
              </p>
              <p className="role-copy">
                Rebuilt Odoo&apos;s design system in Figma with Claude in Orca. Designs were ready for 60 of 62 ERP stories (97%) before planning, giving engineers clear specs for forms, buttons and layouts.
              </p>
              <p className="role-copy">
                Built the Brands dashboard in Apps Script for Retail Ops, so duplicate rows surface in seconds instead of after a 10 minute sheet load.
              </p>
              <p className="role-copy">
                Shipped three mobile responsive D2C brand websites from zero to launch, cutting dev cycles by 70% with Claude Code.
              </p>
            </article>

            <article className="role">
              <div className="role-line">
                <p className="role-title">Product Designer II · Hypefast</p>
                <p className="role-date">Aug 2022 to May 2025</p>
              </div>
              <p className="role-copy">
                Led the Melaka catalog redesign. Partner brands grew revenue 200% in 4 months after the pilot.
              </p>
              <p className="role-copy">
                Established Merchanto, the Hypefast design system, cutting a 3 hour design workflow to under 1 hour.
              </p>
            </article>

            <article className="role">
              <div className="role-line">
                <p className="role-title">Senior UI/UX Designer · PasarPolis</p>
                <p className="role-date">Apr 2021 to Aug 2022</p>
              </div>
              <p className="role-copy">
                Led the Mitra app redesign for 60k+ insurance agents, improving engagement and sales conversion.
              </p>
              <p className="role-copy">
                Scaled the Mitra design system, speeding design to development handoff by 40%.
              </p>
            </article>
          </div>
        </div>
      </div>
    </dialog>
  );
}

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
      {...{ fetchpriority: 'high' }}
    />
  );
}

export default function Hero({ onPageChange }: HeroProps) {
  const { dialogRef, sheetRef, openResume, closeResume } = useResumeDrawer();

  return (
    <div className="office-home" id="top">
      <header className="office-nav">
        <a className="office-wordmark" href="#top">
          <img className="office-wordmark-icon" src="/hero/ghibli-coast.png" alt="" width={20} height={20} />
          Septian Widaryanto
        </a>
        <nav className="office-nav-links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              {...(link.external ? { target: '_blank', rel: 'noopener' } : {})}
              {...(link.href === '#resume'
                ? {
                    onClick: (event: MouseEvent) => {
                      event.preventDefault();
                      openResume();
                    },
                  }
                : {})}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="main-content">
        {/* The 10-second hook: who, what, and proof, before anything else */}
        <section className="hero" aria-hidden="true">
          <HeroLandscape />
          <div className="hero-spacer" />
        </section>

        <section className="hook" aria-label="Introduction">
          <h1 className="hook-role">Product Designer · Building with AI</h1>
          <h2 className="hook-label">2026 highlights</h2>
          <ul className="hook-list">
            <li>
              Rebuilt <a className="hook-link" href="#odoo">Odoo</a>’s design system in Figma so engineers can reuse patterns for forms and layouts.
            </li>
            <li>
              Built <a className="hook-link" href="#melaka">Melaka’s</a> internal platform to replace Retool, saving about $4,000 a year.
            </li>
            <li>
              Designed and built <BrimInline />, a Dynamic Island for Mac that puts AI usage limits, music controls and tasks at the top of the screen.
            </li>
          </ul>
          <p className="hook-bridge">
            I lead design for Hypefast&apos;s digital products, from D2C brand websites to Melaka and our Odoo ERP, and build much of what I design{' '}
            <a className="intro-lab-link" href={LAB_URL} target="_blank" rel="noopener">
              myself with AI
            </a>
            .
          </p>
        </section>

        <HomeShowcase onPageChange={onPageChange} />

        <section className="about-section" id="resume" aria-label="About and experience">
          <Reveal className="about-col">
            <h2 className="section-label">About</h2>
            <div className="about-copy">
              <p>Based in Bekasi, Indonesia.</p>
              <ul className="edu-list" aria-label="Education">
                <li>
                  <span className="edu-degree">Master&apos;s, Digital Business Strategy</span>
                  <span className="edu-school">Universitas Telkom</span>
                </li>
              </ul>
            </div>
          </Reveal>

          <div className="experience-summary">
            <h2 className="section-label">Experience</h2>
            <p className="role-copy">
              Senior Product Designer at Hypefast. Before that, PasarPolis.
            </p>
            <button type="button" className="resume-trigger" onClick={openResume}>
              View experience
            </button>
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
                className={link.label === 'X' ? 'footer-x' : undefined}
                href={link.href}
                {...(link.href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                <span className="dither-highlight">{link.label}</span>
              </a>
            ))}
          </nav>
        </Reveal>
      </footer>

      <ResumeDrawer dialogRef={dialogRef} sheetRef={sheetRef} onClose={closeResume} />
    </div>
  );
}
