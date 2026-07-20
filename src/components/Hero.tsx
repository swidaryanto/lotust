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
            <div className={runEntryMotion ? 'landing-stack entry-block entry-nav' : 'landing-stack'}>
                <nav className="portfolio-nav" aria-label="Primary">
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
                            Currently, I am building a Melaka Internal Platform as Solo Designer &amp; Developer (I used AI).
                            Back then, we used Retool for around 2 years and decided to saved some costs from Retool Subscription around ~$4K/year.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
