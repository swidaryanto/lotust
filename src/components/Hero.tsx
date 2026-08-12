import HomeShowcase from './HomeShowcase';
import './PageShell.css';
import './Hero.css';

interface HeroProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    onPageChange?: (page: string | null) => void;
    runEntryMotion?: boolean;
}

export default function Hero({
    onPageChange,
    runEntryMotion = false,
}: HeroProps) {
    return (
        <section className="landing-hero">
            <div className="page-shell">
                <div className="page-shell-grid">
                    <aside className="page-aside">
                        <div className={runEntryMotion ? 'page-aside-intro entry-block entry-intro' : 'page-aside-intro'}>
                            <div className="page-aside-intro-copy">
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
                            <button
                                type="button"
                                className="aside-product-btn"
                                onClick={() => {
                                    document.getElementById('main-content')?.scrollIntoView({
                                        behavior: 'smooth',
                                        block: 'start',
                                    });
                                }}
                            >
                                Product
                                <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M5 12h14M13 6l6 6-6 6" />
                                </svg>
                            </button>
                        </div>
                    </aside>

                    <main className="page-main" id="main-content">
                        <HomeShowcase onPageChange={onPageChange} />
                    </main>
                </div>
            </div>
        </section>
    );
}
