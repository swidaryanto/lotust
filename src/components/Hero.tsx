import HomeShowcase from './HomeShowcase';
import SeptianTiltCard from './SeptianTiltCard';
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
                <main className="page-main" id="main-content">
                    <div className={runEntryMotion ? 'home-lead entry-block entry-intro' : 'home-lead'}>
                        <SeptianTiltCard />
                        <div className="page-aside-intro-copy">
                            <h1 className="intro-paragraph intro-title">
                                I design and build Melaka Internal Platform for our internal team.
                            </h1>
                            <p className="intro-paragraph">
                                Previously, I designed at{' '}
                                <a
                                    href="https://pasarpolis.io/"
                                    className="hypefast-link"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    PasarPolis
                                </a>
                                , an insurtech company in Indonesia, for 60k+ insurance agents.
                            </p>
                            <p className="intro-paragraph">
                                I ship operational software end to end: research, UI, and AI-assisted builds I still own.
                            </p>
                        </div>
                    </div>
                    <HomeShowcase onPageChange={onPageChange} />
                    <div className="aside-link-row home-link-row">
                        <a
                            className="aside-product-btn"
                            href="https://lab.widaryanto.com"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Lab
                        </a>
                        <a
                            className="aside-product-btn"
                            href="mailto:septianwidaryanto@gmail.com"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Email
                        </a>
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
                        <a
                            className="aside-product-btn"
                            href="https://lovable.dev/@widar"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Lovable
                        </a>
                    </div>
                </main>
            </div>
        </section>
    );
}
