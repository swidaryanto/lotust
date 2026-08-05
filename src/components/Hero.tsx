import { useState } from 'react';
import FeaturedProjectCard from './FeaturedProjectCard';
import FeaturedWritingCard from './FeaturedWritingCard';
import IntroTtsButton from './IntroTtsButton';
import './Hero.css';

interface HeroProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    onPageChange?: (page: string | null) => void;
    runEntryMotion?: boolean;
}

export default function Hero({
    activeTab,
    onTabChange,
    onPageChange,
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
                    <>
                        <div className={runEntryMotion ? 'intro-card entry-block entry-intro' : 'intro-card'}>
                            <IntroTtsButton />
                            <div className="intro-card-content">
                                <h1 className="intro-paragraph intro-title">
                                    Hej! I&apos;m Septian, a Senior Product Designer at{' '}
                                    <a
                                        href="https://www.hypefast.id/"
                                        className="hypefast-link"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Hypefast
                                    </a>{' '}
                                    focused on B2B SaaS, Operational apps, and D2C commerce, and Internal Platform.
                                </h1>
                                <p className="intro-paragraph">
                                    Currently, I&apos;m building Melaka Internal Platform as Design Engineer (alongside Product Design).
                                    After ~2 years on Retool, I moved us to our own stack, saving ~$4K/year.
                                </p>
                            </div>
                        </div>
                        <div className={runEntryMotion ? 'project-card-entry entry-block entry-project' : 'project-card-entry'}>
                            <FeaturedProjectCard onPageChange={onPageChange} />
                        </div>
                        <div className={runEntryMotion ? 'project-card-entry entry-block entry-writing' : 'project-card-entry'}>
                            <FeaturedWritingCard onPageChange={onPageChange} />
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
