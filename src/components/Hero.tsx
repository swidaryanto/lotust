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
                            <div className="aside-link-row">
                                <span className="aside-link-label">Find me at</span>
                                <a
                                    className="aside-product-btn"
                                    href="https://www.linkedin.com/in/mseptianwidaryanto/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    LinkedIn
                                </a>
                                <a
                                    className="aside-product-btn"
                                    href="https://github.com/swidaryanto"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Github
                                </a>
                            </div>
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
