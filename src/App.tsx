import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Hero from './components/Hero';
import { track } from './analytics';
import BackArrowIcon from './components/BackArrowIcon';
import MedusaeBackground from './components/MedusaeBackground';
import PageLoading from './components/PageLoading';
import './components/PageShell.css';

const VALID_TABS = new Set(['home']);
const DEFAULT_DOCUMENT_TITLE = 'M Septian W - Design Work';

const TAB_TITLES: Record<string, string> = {
  home: 'Septian Widaryanto',
};

const TAB_ANNOUNCEMENTS: Record<string, string> = {
  home: 'Home loaded',
};

const getPageAnnouncement = (page: string) => {
  if (page === 'promo-visibility') return 'Project page loaded';
  if (page === 'chatgpt-coming-soon') return 'Coming soon page loaded';
  if (page === 'animate-experiments') return 'Article loaded';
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
const PromoVisibility = lazy(() => import('./components/PromoVisibility'));
const CmsPostPage = lazy(() => import('./components/CmsPostPage'));
const AnimateExperiments = lazy(() => import('./components/AnimateExperiments'));

function App() {
  const isFirstNavigationRef = useRef(true);
  const [routeAnnouncement, setRouteAnnouncement] = useState('');

  const [activeTab, setActiveTab] = useState(() => getNavigationStateFromUrl().tab);

  const [currentPage, setCurrentPage] = useState<string | null>(() => getNavigationStateFromUrl().page);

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

  // Counts every way a project page opens: clicks, shared links, reloads, Back/Forward.
  useEffect(() => {
    if (currentPage) track('project_opened', { project: currentPage.replace(/^cms-post:/, '') });
  }, [currentPage]);

  useEffect(() => {
    document.body.classList.add('landing-page');
    return () => {
      document.body.classList.remove('landing-page');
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
    const scrollForRoute = () => {
      const hash = window.location.hash;
      if (!currentPage && /^#[A-Za-z][\w-]*$/.test(hash)) {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    };

    scrollForRoute();
    requestAnimationFrame(scrollForRoute);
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

  const isCasePage = currentPage?.startsWith('cms-post:');

  const renderContent = () => {
    if (currentPage === 'promo-visibility') {
      return <PromoVisibility onBack={() => handlePageChange(null)} />;
    }
    if (currentPage === 'animate-experiments') {
      return <AnimateExperiments onBack={() => handlePageChange(null)} />;
    }
    if (currentPage === 'chatgpt-coming-soon') {
      return (
        <div>
          <button
            className="project-back"
            onClick={() => handlePageChange(null)}
            style={{ marginBottom: '2rem' }}
          >
            <BackArrowIcon />
          Back to Home
          </button>
          <ComingSoon />
        </div>
      );
    }

    return null;
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {routeAnnouncement}
      </div>
      {currentPage && !isCasePage ? <MedusaeBackground isDark={false} /> : null}
      {!currentPage && <Hero onPageChange={handlePageChange} />}
      {currentPage && currentPage.startsWith('cms-post:') ? (
        <Suspense fallback={<PageLoading className="page-loading--article" />}>
          <CmsPostPage
            slug={currentPage.slice('cms-post:'.length)}
            onBack={() => handlePageChange(null)}
          />
        </Suspense>
      ) : null}
      {currentPage && !isCasePage && (
        <section className="landing-hero">
          <div className="page-shell">
            <main id="main-content" className="page-main page-main--article">
              <Suspense fallback={<PageLoading className="page-loading--article" />}>
                {renderContent()}
              </Suspense>
            </main>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
