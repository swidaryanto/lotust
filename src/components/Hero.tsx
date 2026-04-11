import { useState, useEffect } from 'react';
import './Hero.css';
import { triggerSuccessHaptic } from '../utils/haptics';

interface HeroProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    runEntryMotion?: boolean;
    isMobileDarkThemeEnabled: boolean;
    isMobileViewport: boolean;
    onToggleMobileTheme: () => void;
}

function ThemeIcon({ isDark }: { isDark: boolean }) {
    if (isDark) {
        return (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 3.5v2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M12 18.3v2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M5.8 5.8l1.6 1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M16.6 16.6l1.6 1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M3.5 12h2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M18.3 12h2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M5.8 18.2l1.6-1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M16.6 7.4l1.6-1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M21 13.15A8.75 8.75 0 1 1 10.85 3 6.9 6.9 0 1 0 21 13.15Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function Hero({
    activeTab,
    onTabChange,
    runEntryMotion = false,
    isMobileDarkThemeEnabled,
    isMobileViewport,
    onToggleMobileTheme,
}: HeroProps) {
    const [cmdPressed, setCmdPressed] = useState(false);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Meta') setCmdPressed(true); };
        const onKeyUp = (e: KeyboardEvent) => { if (e.key === 'Meta') setCmdPressed(false); };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, []);

    const handleMainMenuClick = (tab: string) => {
        triggerSuccessHaptic();
        onTabChange(tab);
    };

    return (
        <section className="container" style={{ paddingBottom: activeTab === 'home' ? '0rem' : '0' }}>
            <div className={runEntryMotion ? 'nav-wrapper entry-block entry-nav' : 'nav-wrapper'}>
                <nav className={`portfolio-nav${cmdPressed ? ' cmd-pressed' : ''}`}>
                    <button
                        className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
                        onClick={() => handleMainMenuClick('home')}
                    >
                        Home
                    </button>
                    <span className="nav-separator">/</span>
                    <button
                        className={`nav-item nav-item-with-shortcut nav-item-resume ${activeTab === 'resume' ? 'active' : ''}`}
                        onClick={() => handleMainMenuClick('resume')}
                    >
                        <span className="nav-item-label">resume</span>
                        <span className="nav-shortcut-inline" aria-hidden="true">
                            <span className="shortcut-symbol">⌘</span>
                            <span>K</span>
                        </span>
                    </button>
                    <span className="nav-separator">/</span>
                    <div className="nav-item-with-dropdown">
                        <button
                            className={`nav-item nav-item-with-shortcut ${activeTab === 'activity' ? 'active' : ''}`}
                            onClick={() => handleMainMenuClick('activity')}
                            aria-describedby="activity-space-dropdown"
                        >
                            <span className="nav-item-label">Activity Space</span>
                            <span className="nav-shortcut-inline" aria-hidden="true">
                                <span className="shortcut-symbol">⌘</span>
                                <span>L</span>
                            </span>
                        </button>
                        <div
                            id="activity-space-dropdown"
                            className="activity-space-dropdown"
                            role="note"
                            aria-label="Activity Space description"
                        >
                            My activity outside working hours. Currently, exploring many things in AI.
                        </div>
                    </div>
                </nav>

                <button
                    type="button"
                    className="mobile-theme-toggle"
                    onClick={onToggleMobileTheme}
                    aria-label={isMobileDarkThemeEnabled ? 'Switch to light theme' : 'Switch to dark theme'}
                    aria-pressed={isMobileDarkThemeEnabled}
                    aria-hidden={!isMobileViewport}
                    tabIndex={isMobileViewport ? 0 : -1}
                >
                    <ThemeIcon isDark={isMobileDarkThemeEnabled} />
                </button>
            </div>

            {activeTab === 'home' && (
                <div className={runEntryMotion ? 'intro-content entry-block entry-intro' : 'intro-content'}>
                    <p className="intro-paragraph">
                        Hej! I&apos;m Septian Widaryanto, a Senior Product Designer at <a href="https://www.hypefast.id/" className="hypefast-link"><strong>Hypefast</strong></a>{" "}
                        focused on B2B dashboards and operational apps, D2C commerce, and Design Systems.
                    </p>
                    <p className="intro-paragraph">
                        I help 3+ Hypefast brands grow &amp; you can explore my current work on
                        <a href="https://dashboard.melaka.app/login"> Melaka.app</a> and the <a href="?tab=activity#d2c-projects">D2C Website</a> and Internal Web (to save around ~6k/year from Retool!).
                    </p>

                    <p className="intro-paragraph">
                        This page is still growing, but I’m happy to share it with you. If you’d like to see my past projects
                        and the story of my mentoring sessions, just scroll below—I’d love your feedback or a friendly greeting!
                    </p>
                </div>
            )}
        </section>
    );
}
