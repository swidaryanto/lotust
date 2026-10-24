import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Hero from './components/Hero';
import Resume from './components/Resume';
import SiteNav from './components/SiteNav';
import StudyCaseList from './components/StudyCaseList';
import BackArrowIcon from './components/BackArrowIcon';
import MedusaeBackground from './components/MedusaeBackground';
import PageLoading from './components/PageLoading';
import './components/PageShell.css';

const VALID_TABS = new Set(['home', 'study', 'resume']);
const DEFAULT_DOCUMENT_TITLE = 'M Septian W - Design Work';

const TAB_TITLES: Record<string, string> = {
  home: DEFAULT_DOCUMENT_TITLE,
  study: 'Study Case · Septian Widaryanto',
  resume: 'Resume · Septian Widaryanto',
};

const TAB_ANNOUNCEMENTS: Record<string, string> = {
  home: 'Home loaded',
  study: 'Study Case loaded',
  resume: 'Resume loaded',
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
  const normalized = tabParam === 'activity' ? 'study' : tabParam;
  const tab = VALID_TABS.has(normalized) ? normalized : 'home';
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
    document.body.classList.add('landing-page');
    return () => {
      document.body.classList.remove('landing-page');
    };
  }, []);

  useEffect(() => {
    const onHome = !currentPage && activeTab === 'home';
    const onStudy = !currentPage && activeTab === 'study';
    document.body.classList.toggle('hybrid-home', onHome);
    document.body.classList.toggle('hybrid-study', onStudy);
    return () => {
      document.body.classList.remove('hybrid-home');
      document.body.classList.remove('hybrid-study');
    };
  }, [activeTab, currentPage]);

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

  const backLabel =
    activeTab === 'study' ? 'Back to Study Case' : activeTab === 'resume' ? 'Back to Resume' : 'Back to Home';

  const renderContent = () => {
    if (currentPage?.startsWith('cms-post:')) {
      const slug = currentPage.replace('cms-post:', '');
      return <CmsPostPage slug={slug} onBack={() => handlePageChange(null)} backLabel={backLabel} />;
    }
    if (currentPage === 'promo-visibility') {
      return <PromoVisibility onBack={() => handlePageChange(null)} backLabel={backLabel} />;
    }
    if (currentPage === 'animate-experiments') {
      return <AnimateExperiments onBack={() => handlePageChange(null)} backLabel={backLabel} />;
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
            {backLabel}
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
      <MedusaeBackground isDark={false} />
      {!currentPage && activeTab === 'home' && (
        <Hero
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onPageChange={handlePageChange}
        />
      )}
      {!currentPage && activeTab === 'study' && (
        <StudyCaseList
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onPageChange={handlePageChange}
        />
      )}
      {!currentPage && activeTab === 'resume' && (
        <section className="landing-hero">
          <div className="page-shell">
            <div className="resume-frame">
              <SiteNav activeTab={activeTab} onTabChange={handleTabChange} tone="default" />
              <main id="main-content">
                <Resume />
              </main>
            </div>
          </div>
        </section>
      )}
      {currentPage && (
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
