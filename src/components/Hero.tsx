import { useState, useEffect } from 'react';
import './Hero.css';
import { triggerSuccessHaptic } from '../utils/haptics';
import sunIcon from '../assets/sun.svg';
import fullMoonIcon from '../assets/full-moon.svg';

interface HeroProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    runEntryMotion?: boolean;
    isMobileDarkThemeEnabled: boolean;
    isMobileViewport: boolean;
    onToggleMobileTheme: () => void;
}

function ThemeIcon({ isDark }: { isDark: boolean }) {
    return (
        <img
            className="mobile-theme-icon"
            src={isDark ? fullMoonIcon : sunIcon}
            alt=""
            aria-hidden="true"
        />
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
        <section className={`container${activeTab === 'home' || activeTab === 'resume' || activeTab === 'activity' ? ' container-home' : ''}`} style={{ paddingBottom: activeTab === 'home' ? '0rem' : '0' }}>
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
                            My projects at work and vibe code in weekends.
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
                        Hej! I&apos;m Septian, a Sr. Product Designer at <a href="https://www.hypefast.id/" className="hypefast-link"><strong>Hypefast</strong></a>{" "}
                        focused on Design Systems, B2B dashboards, Operational apps, and D2C commerce.
                    </p>
                    <p className="intro-paragraph">
                        Currently, building Internal Tools with vibe coding to save ~$4K/year from Reto** Subs.
                    </p>

                </div>
            )}
        </section>
    );
}
