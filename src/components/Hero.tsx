import SelectedWork from './SelectedWork';
import SiteNav from './SiteNav';
import './HybridHome.css';

interface HeroProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onPageChange?: (page: string | null) => void;
}

export default function Hero({
  activeTab,
  onTabChange,
  onPageChange,
}: HeroProps) {
  return (
    <div className="hybrid-home">
      <section className="hybrid-hero" aria-label="Intro">
        <img
          className="hybrid-hero-photo"
          src="/hero/coast.jpg"
          alt=""
          width={1670}
          height={941}
        />
        <div className="hybrid-hero-vignette" aria-hidden="true" />
        <div className="hybrid-hero-content">
          <SiteNav activeTab={activeTab} onTabChange={onTabChange} tone="inverse" />
          <div className="glass-card">
            <h1>Hi I'm Septian. I design and build Melaka Internal Platform for our internal team.</h1>
            <p>
              Previously, I designed at{' '}
              <a href="https://pasarpolis.io/" target="_blank" rel="noopener noreferrer">
                PasarPolis
              </a>
              , an insurtech company in Indonesia, for 60k+ insurance agents.
            </p>
            <p>
              I ship operational software end to end: research, UI, and AI-assisted builds I still own.
            </p>
            <button type="button" className="glass-cta" onClick={() => onTabChange('study')}>
              View study cases
            </button>
          </div>
        </div>
      </section>
      <SelectedWork onPageChange={onPageChange} onOpenStudy={() => onTabChange('study')} />
    </div>
  );
}
