import { useState } from 'react';
import './Hero.css';

interface HeroProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    runEntryMotion?: boolean;
}

export default function Hero({
    activeTab,
    onTabChange,
    runEntryMotion = false,
}: HeroProps) {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <section className="landing-hero">
            <div className="landing-stack">
                <nav
                    className={runEntryMotion ? 'portfolio-nav entry-block entry-nav' : 'portfolio-nav'}
                    aria-label="Primary"
                >
                    <button
                        type="button"
                        className="mobile-menu-toggle"
                        aria-expanded={menuOpen}
                        aria-controls="portfolio-nav-links"
                        onClick={() => setMenuOpen((isOpen) => !isOpen)}
                    >
                        <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
                        <span aria-hidden="true" className="mobile-menu-icon">
                            <span />
                            <span />
                            <span />
                        </span>
                    </button>

                    <div
                        id="portfolio-nav-links"
                        className={`portfolio-nav-links${menuOpen ? ' is-open' : ''}`}
                    >
                        <button
                            className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
                            onClick={() => {
                                onTabChange('home');
                                setMenuOpen(false);
                            }}
                            aria-current={activeTab === 'home' ? 'page' : undefined}
                        >
                            Home
                        </button>
                        <button type="button" className="nav-item nav-item-soon" disabled aria-disabled="true">
                            <span className="nav-item-label">Resume</span>
                            <span className="nav-soon-pill">(coming soon)</span>
                        </button>
                        <button type="button" className="nav-item nav-item-soon" disabled aria-disabled="true">
                            <span className="nav-item-label">AI Product</span>
                            <span className="nav-soon-pill">(coming soon)</span>
                        </button>
                    </div>
                </nav>

                {activeTab === 'home' && (
                    <div className={runEntryMotion ? 'intro-card entry-block entry-intro' : 'intro-card'}>
                        {/* Fake glass: blurred copy of page bg. No backdrop-filter = no grey flash. */}
                        <div className="intro-card-frost" aria-hidden="true" />
                        <div className="intro-card-tint" aria-hidden="true" />
                        <div className="intro-card-content">
                            <h1 className="intro-paragraph intro-title">
                                Hej! I&apos;m Septian, a Sr. Product Designer at{' '}
                                <a
                                    href="https://www.hypefast.id/"
                                    className="hypefast-link"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Hypefast
                                </a>{' '}
                                focused on B2B SaaS, Operational apps, and D2C commerce.
                            </h1>
                            <p className="intro-paragraph">
                                Currently, I'm building a Melaka Internal Platform as Design Engineer.
                                Use Retool for around 2 years, now decided to reduce the cost by ~$4K/year build our own platform.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
