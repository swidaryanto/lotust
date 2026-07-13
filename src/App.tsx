import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Hero from './components/Hero';
import StudyCases from './components/StudyCases';
import BackArrowIcon from './components/BackArrowIcon';
import MedusaeBackground from './components/MedusaeBackground';
import PeerPushBadge from './components/PeerPushBadge';
import { triggerSuccessHaptic } from './utils/haptics';

const MOBILE_BREAKPOINT = 768;

const playThemeSound = (toDark: boolean) => {
  const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  const notes = toDark
    ? [523, 415, 330, 262] // C5 → Ab4 → E4 → C4 (descending, moody)
    : [262, 330, 415, 523]; // C4 → E4 → Ab4 → C5 (ascending, bright)
  let time = ctx.currentTime;
  notes.forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.08, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.12);
    time += 0.1;
  });
};
const MOBILE_THEME_STORAGE_KEY = 'mobile-dark-theme-enabled';
const VALID_TABS = new Set(['home', 'resume', 'activity']);
const DEFAULT_DOCUMENT_TITLE = 'Septian Widaryanto - Design & Development Portfolio';

const TAB_TITLES: Record<string, string> = {
  home: DEFAULT_DOCUMENT_TITLE,
  resume: 'Resume - Septian Widaryanto',
  activity: 'Projects - Septian Widaryanto',
};

const TAB_ANNOUNCEMENTS: Record<string, string> = {
  home: 'Home loaded',
  resume: 'Resume loaded',
  activity: 'Projects loaded',
};

const getPageAnnouncement = (page: string) => {
  if (page === 'promo-visibility') return 'Project page loaded';
  if (page === 'chatgpt-coming-soon') return 'Coming soon page loaded';
  if (page.startsWith('cms-post:')) return 'Article loaded';
  return 'Page loaded';
};

const getNavigationStateFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab') || 'home';
  const tab = VALID_TABS.has(tabParam) ? tabParam : 'home';
  const page = params.get('page') || null;
  return { tab, page };
};

const ComingSoon = lazy(() => import('./components/ComingSoon'));
const Resume = lazy(() => import('./components/Resume'));
const ActivitySpace = lazy(() => import('./components/ActivitySpace'));
const PromoVisibility = lazy(() => import('./components/PromoVisibility'));
const CmsPostPage = lazy(() => import('./components/CmsPostPage'));

function App() {
  const [runEntryMotion, setRunEntryMotion] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.innerWidth <= MOBILE_BREAKPOINT);
  const [isMobileDarkThemeEnabled, setIsMobileDarkThemeEnabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(MOBILE_THEME_STORAGE_KEY) === 'true';
  });
  const hasMountedThemeRef = useRef(false);
  const isFirstNavigationRef = useRef(true);
  const [routeAnnouncement, setRouteAnnouncement] = useState('');

  const [activeTab, setActiveTab] = useState(() => getNavigationStateFromUrl().tab);

  const [currentPage, setCurrentPage] = useState<string | null>(() => getNavigationStateFromUrl().page);
  const isDarkThemeActive = isMobileViewport && isMobileDarkThemeEnabled;

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(null);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    url.searchParams.delete('page');
    url.hash = '';
    window.history.pushState({}, '', url);
  };

  const handlePageChange = (page: string | null) => {
    setCurrentPage(page);
    const url = new URL(window.location.href);
    if (page) {
      url.searchParams.set('page', page);
    } else {
      url.searchParams.delete('page');
    }
    window.history.pushState({}, '', url);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRunEntryMotion(false);
    }, 1400);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const updateViewportMode = (event: MediaQueryListEvent | MediaQueryList) => {
      setIsMobileViewport(event.matches);
    };

    updateViewportMode(mediaQuery);
    mediaQuery.addEventListener('change', updateViewportMode);

    return () => {
      mediaQuery.removeEventListener('change', updateViewportMode);
    };
  }, []);

  useEffect(() => {
    const shouldUseDarkTheme = isMobileViewport && isMobileDarkThemeEnabled;
    document.body.dataset.theme = shouldUseDarkTheme ? 'dark' : 'light';
  }, [isMobileViewport, isMobileDarkThemeEnabled]);

  useEffect(() => {
    if (!isMobileViewport) {
      delete document.body.dataset.themeTransition;
      delete document.body.dataset.themeDirection;
      return;
    }

    if (!hasMountedThemeRef.current) {
      hasMountedThemeRef.current = true;
      return;
    }

    playThemeSound(isMobileDarkThemeEnabled);
    const direction = isMobileDarkThemeEnabled ? 'to-dark' : 'to-light';
    document.body.dataset.themeDirection = direction;
    document.body.dataset.themeTransition = 'running';
    const timer = window.setTimeout(() => {
      delete document.body.dataset.themeTransition;
      delete document.body.dataset.themeDirection;
    }, 560);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isMobileDarkThemeEnabled, isMobileViewport]);

  useEffect(() => {
    window.localStorage.setItem(
      MOBILE_THEME_STORAGE_KEY,
      String(isMobileDarkThemeEnabled),
    );
  }, [isMobileDarkThemeEnabled]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const isModifierPressed = event.metaKey || event.ctrlKey;
      const isResumeShortcut = isModifierPressed && key === 'k';
      const isActivityShortcut = isModifierPressed && key === 'l';

      if (!isResumeShortcut && !isActivityShortcut) {
        return;
      }

      event.preventDefault();
      triggerSuccessHaptic();
      const targetTab = isActivityShortcut ? 'activity' : 'resume';
      setActiveTab(targetTab);
      setCurrentPage(null);

      const url = new URL(window.location.href);
      url.searchParams.set('tab', targetTab);
      url.searchParams.delete('page');
      window.history.pushState({}, '', url);
    };

    window.addEventListener('keydown', handleShortcut);
    return () => {
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  useEffect(() => {
    const syncStateFromUrl = () => {
      const { tab, page } = getNavigationStateFromUrl();
      setActiveTab(tab);
      setCurrentPage(page);
    };

    window.addEventListener('popstate', syncStateFromUrl);
    return () => {
      window.removeEventListener('popstate', syncStateFromUrl);
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'activity' && window.location.hash) {
      const hashTarget = document.querySelector(window.location.hash);
      if (hashTarget) {
        hashTarget.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
    }

    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    };

    scrollToTop();
    requestAnimationFrame(scrollToTop);
  }, [activeTab, currentPage]);

  useEffect(() => {
    if (currentPage?.startsWith('cms-post:')) return;
    document.title = currentPage ? DEFAULT_DOCUMENT_TITLE : (TAB_TITLES[activeTab] || DEFAULT_DOCUMENT_TITLE);
  }, [activeTab, currentPage]);

  useEffect(() => {
    if (isFirstNavigationRef.current) {
      isFirstNavigationRef.current = false;
      return;
    }

    const announcement = currentPage
      ? getPageAnnouncement(currentPage)
      : (TAB_ANNOUNCEMENTS[activeTab] || 'Page loaded');

    setRouteAnnouncement(announcement);
  }, [activeTab, currentPage]);

  const renderContent = () => {
    // If a specific page is selected, render it
    if (currentPage?.startsWith('cms-post:')) {
      const slug = currentPage.replace('cms-post:', '');
      return <CmsPostPage slug={slug} onBack={() => handlePageChange(null)} />;
    }
    if (currentPage === 'promo-visibility') {
      return <PromoVisibility onBack={() => handlePageChange(null)} />;
    }
    if (currentPage === 'chatgpt-coming-soon') {
      return (
        <div>
          <button
            className="project-back"
            onClick={() => handlePageChange(null)}
            style={{ marginBottom: '2rem' }} // Ensure consistent spacing
          >
            <BackArrowIcon />
            Back to Projects
          </button>
          <ComingSoon />
        </div>
      );
    }

    switch (activeTab) {
      case 'home':
        return <StudyCases onPageChange={handlePageChange} />;
      case 'resume':
        return <Resume />;
      case 'activity':
        return <ActivitySpace />;
      default:
        return <ComingSoon />;
    }
  };

  return (
    <div
      className={runEntryMotion ? 'app-entry' : undefined}
      style={{ minHeight: '100vh' }}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {routeAnnouncement}
      </div>
      <PeerPushBadge />
      {!currentPage && activeTab === 'home' && <MedusaeBackground isDark={isDarkThemeActive} />}
      {!currentPage && (
        <Hero
          activeTab={activeTab}
          onTabChange={handleTabChange}
          runEntryMotion={runEntryMotion}
          isMobileDarkThemeEnabled={isMobileDarkThemeEnabled}
          isMobileViewport={isMobileViewport}
          onToggleMobileTheme={() => setIsMobileDarkThemeEnabled((prev) => !prev)}
        />
      )}
      <main
        id="main-content"
        className={`${runEntryMotion ? 'container entry-block entry-content' : 'container'}${currentPage || (!currentPage && (activeTab === 'home' || activeTab === 'resume' || activeTab === 'activity')) ? ' container-home' : ''}`}
        style={{ paddingTop: currentPage ? '3rem' : 0 }}
      >
        <Suspense fallback={(
          <div className="page-loading" role="status" aria-live="polite" aria-label="Loading content">
            <div className="page-loading-dot-matrix" aria-hidden="true">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
            <p className="page-loading-text">Loading the content</p>
          </div>
        )}>
          {renderContent()}
        </Suspense>
      </main>
    </div>
  );
}

export default App;
