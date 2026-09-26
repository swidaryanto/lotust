import { type CSSProperties, useEffect, useState } from 'react';
import { hasSanityConfig, sanityClient } from '../lib/sanity';
import PageLoading from './PageLoading';
import './HomeShowcase.css';

interface HomeShowcaseProps {
  onPageChange?: (page: string | null) => void;
}

interface ShowcaseItem {
  id: string;
  index: string;
  title: string;
  description: string;
  page: string;
  preview?: boolean;
}

interface CmsPost {
  _id: string;
  title?: string;
  subtitle?: string;
  category?: string;
  slug?: string;
}

const FALLBACK_ITEMS: ShowcaseItem[] = [
  {
    id: 'fallback-promo',
    index: '01',
    title: 'Aligning UI to user expectations to increase conversion rate',
    description: 'Project',
    page: 'cms-post:aligning-ui-to-user-expectations-to-increase-conversion-rate',
  },
  {
    id: 'fallback-ghostty',
    index: '02',
    title: 'Ghostty: turned the terminal into my design workflow',
    description: 'Experiment',
    page: 'cms-post:ghostty-turned-terminal-into-my-design-workflow',
  },
  {
    id: 'fallback-flowchart',
    index: '03',
    title: 'Flowchart: tech sharing session',
    description: 'Experiment',
    page: 'cms-post:what-is-flowchart',
  },
];

const padIndex = (n: number) => String(n).padStart(2, '0');

const PINNED_FIRST_SLUG = 'aligning-ui-to-user-expectations-to-increase-conversion-rate';
const PREVIEW_BY_TITLE = /4k|retool/i;
const PREVIEW_SRC = '/showcase/melaka-internal-tools.mp4';
const PREVIEW_POSTER = '/showcase/melaka-internal-tools.jpg';

const sortWithPinnedFirst = (posts: CmsPost[]) => {
  const pinned = posts.filter((post) => post.slug === PINNED_FIRST_SLUG);
  const rest = posts.filter((post) => post.slug !== PINNED_FIRST_SLUG);
  return [...pinned, ...rest];
};

const FINE_HOVER = '(hover: hover) and (pointer: fine)';

function useTapPlay() {
  const [on, setOn] = useState(false);

  const toggle = () => {
    if (window.matchMedia(FINE_HOVER).matches) return;
    setOn((value) => !value);
  };

  return { on, toggle };
}

function DemoHint({ hover, tap }: { hover: string; tap: string }) {
  return (
    <p className="simple-transform-hint">
      <span className="hint-fine">{hover}</span>
      <span className="hint-touch">{tap}</span>
    </p>
  );
}

const ArrowDownIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M18.25 14L12 20.25L5.75 14M12 19.5V3.75"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function SimpleTransformDemo() {
  const { on, toggle } = useTapPlay();

  return (
    <div className="showcase-item-surface showcase-item-surface--demo">
      <button
        type="button"
        className={on ? 'simple-transform-box is-on' : 'simple-transform-box'}
        aria-pressed={on}
        aria-label="Lift the box"
        onClick={toggle}
      />
      <DemoHint
        hover="Hover the box. It slides up, then eases back."
        tap="Tap the box. It slides up."
      />
    </div>
  );
}

function CardHoverDemo() {
  const { on, toggle } = useTapPlay();

  return (
    <div className="showcase-item-surface showcase-item-surface--demo">
      <button
        type="button"
        className={on ? 'hover-card is-on' : 'hover-card'}
        aria-pressed={on}
        aria-label="Reveal the card name"
        onClick={toggle}
      >
        <span className="hover-card-visual" />
        <span className="hover-card-description">
          <span className="hover-card-title">Project name</span>
          <span className="hover-card-subtitle">Project description</span>
        </span>
      </button>
      <DemoHint
        hover="Hover the card. The name slides up from the bottom."
        tap="Tap the card. The name slides up."
      />
    </div>
  );
}

function DownloadArrowDemo() {
  const { on, toggle } = useTapPlay();

  return (
    <div className="showcase-item-surface showcase-item-surface--demo">
      <button
        type="button"
        className={on ? 'download-button is-on' : 'download-button'}
        aria-pressed={on}
        aria-label="Play download arrow"
        onClick={toggle}
      >
        <span className="download-arrows">
          <ArrowDownIcon />
          <ArrowDownIcon />
        </span>
      </button>
      <DemoHint
        hover="Hover the button. One arrow leaves down, the next comes in from the top."
        tap="Tap the button. Arrows swap."
      />
    </div>
  );
}

function ShowcaseDesc({
  children,
  hint,
  onHintClick,
}: {
  children: string;
  hint?: string;
  onHintClick?: () => void;
}) {
  return (
    <div className={hint ? 'showcase-item-desc showcase-item-desc--swap' : 'showcase-item-desc'}>
      <span className="showcase-item-desc-text">{children}</span>
      {hint ? (
        <button
          type="button"
          className="showcase-item-desc-hint"
          onClick={onHintClick}
          tabIndex={-1}
        >
          {hint}
          <svg
            className="showcase-item-desc-hint-arrow"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 5.75L20.25 12L14 18.25M19.5 12H3.75"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      ) : null}
    </div>
  );
}

function ToastDemo() {
  const [toasts, setToasts] = useState(0);

  return (
    <div className="showcase-item-surface showcase-item-surface--demo showcase-item-surface--demo-toast">
      <div className="toast-stage">
        <div className="toaster" aria-live="polite">
          {Array.from({ length: toasts }).map((_, i) => (
            <div
              key={i}
              className="toast"
              style={{ '--offset': toasts - 1 - i } as CSSProperties}
            >
              <span className="toast-title">Event Created</span>
              <span className="toast-desc">Monday, January 3rd at 6:00pm</span>
            </div>
          ))}
        </div>
        <div className="toast-actions">
          <button
            type="button"
            className="toast-add"
            onClick={() => setToasts(toasts + 1)}
          >
            Add toast
          </button>
          {toasts > 0 ? (
            <button
              type="button"
              className="toast-add toast-add--quiet"
              onClick={() => setToasts(0)}
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>
      <DemoHint
        hover="Click Add toast. The stack slides. Click again before it finishes: it changes direction."
        tap="Tap Add toast. Stack slides. Tap again to reverse."
      />
    </div>
  );
}

export default function HomeShowcase({ onPageChange }: HomeShowcaseProps) {
  const [items, setItems] = useState<ShowcaseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sanityClient || !hasSanityConfig) {
      setItems(FALLBACK_ITEMS);
      setIsLoading(false);
      return;
    }

    const query = `*[_type == "post"
      && defined(slug.current)
      && !(_id in path("drafts.**"))
    ] | order(coalesce(publishedAt, _createdAt) desc){
      _id,
      title,
      subtitle,
      category,
      "slug": slug.current
    }`;

    let cancelled = false;

    sanityClient
      .fetch<CmsPost[]>(query)
      .then((posts) => {
        if (cancelled) return;
        if (!posts?.length) {
          setItems(FALLBACK_ITEMS);
          return;
        }

        setItems(
          sortWithPinnedFirst(posts)
            .filter((post) => post.title && post.slug)
            .map((post, i) => ({
              id: post._id,
              index: padIndex(i + 1),
              title: post.title as string,
              description: post.subtitle || post.category || 'Post',
              page: `cms-post:${post.slug}`,
              preview: PREVIEW_BY_TITLE.test(post.title as string),
            })),
        );
      })
      .catch(() => {
        if (!cancelled) setItems(FALLBACK_ITEMS);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return <PageLoading className="home-showcase-loading" />;
  }

  if (!items.length) return null;

  const demoIndex = padIndex(items.length + 1);
  const cardHoverIndex = padIndex(items.length + 2);
  const downloadArrowIndex = padIndex(items.length + 3);
  const toastIndex = padIndex(items.length + 4);

  return (
    <div className="home-showcase">
      {items.map((item) => (
        <article key={item.id} className="showcase-item" id={`showcase-${item.id}`}>
          <header className="showcase-item-header">
            <div className="showcase-item-heading">
              <span className="showcase-item-index">{item.index}</span>
              <h2 className="showcase-item-title">
                <button
                  type="button"
                  className="showcase-item-title-btn"
                  onClick={() => onPageChange?.(item.page)}
                >
                  {item.title}
                </button>
              </h2>
            </div>
            <ShowcaseDesc
              hint="Click to read"
              onHintClick={() => onPageChange?.(item.page)}
            >
              {item.description}
            </ShowcaseDesc>
          </header>

          {item.preview ? (
            <button
              type="button"
              className="showcase-item-surface showcase-item-surface--media"
              onClick={() => onPageChange?.(item.page)}
              aria-label={`Open ${item.title}`}
            >
              <img
                className="showcase-item-media-poster"
                src={PREVIEW_POSTER}
                alt=""
              />
              <video
                className="showcase-item-media"
                src={PREVIEW_SRC}
                poster={PREVIEW_POSTER}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
              />
            </button>
          ) : null}
        </article>
      ))}

      <article className="showcase-item" id="showcase-simple-transform">
        <header className="showcase-item-header">
          <div className="showcase-item-heading">
            <span className="showcase-item-index">{demoIndex}</span>
            <h2 className="showcase-item-title">Animate: simple transform</h2>
          </div>
          <ShowcaseDesc>Animation Experiment</ShowcaseDesc>
        </header>

        <SimpleTransformDemo />
      </article>

      <article className="showcase-item" id="showcase-card-hover">
        <header className="showcase-item-header">
          <div className="showcase-item-heading">
            <span className="showcase-item-index">{cardHoverIndex}</span>
            <h2 className="showcase-item-title">Animate: card hover</h2>
          </div>
          <ShowcaseDesc>Animation Experiment</ShowcaseDesc>
        </header>

        <CardHoverDemo />
      </article>

      <article className="showcase-item" id="showcase-download-arrow">
        <header className="showcase-item-header">
          <div className="showcase-item-heading">
            <span className="showcase-item-index">{downloadArrowIndex}</span>
            <h2 className="showcase-item-title">Animate: download arrow</h2>
          </div>
          <ShowcaseDesc>Animation Experiment</ShowcaseDesc>
        </header>

        <DownloadArrowDemo />
      </article>

      <article className="showcase-item" id="showcase-toast">
        <header className="showcase-item-header">
          <div className="showcase-item-heading">
            <span className="showcase-item-index">{toastIndex}</span>
            <h2 className="showcase-item-title">Animate: toast</h2>
          </div>
          <ShowcaseDesc>Animation Experiment</ShowcaseDesc>
        </header>

        <ToastDemo />
      </article>
    </div>
  );
}
