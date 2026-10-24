import { useEffect, useState } from 'react';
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

const padIndex = (n: number) => String(n).padStart(2, '0');

const PINNED_FIRST_SLUG = 'designing-and-building-melaka-internal-tools-after-2-years-on-retool';
const PREVIEW_BY_TITLE = /4k|retool/i;
const PREVIEW_SRC = '/showcase/melaka-internal-tools.mp4';
const PREVIEW_POSTER = '/showcase/melaka-internal-tools.jpg';

const FALLBACK_ITEMS: ShowcaseItem[] = [
  {
    id: 'fallback-melaka',
    index: '01',
    title: 'Designing and building Melaka Internal Tools after 2 years on Retool',
    description: 'Project',
    page: `cms-post:${PINNED_FIRST_SLUG}`,
  },
  {
    id: 'fallback-promo',
    index: '02',
    title: 'Aligning UI to user expectations to increase conversion rate',
    description: 'Project',
    page: 'cms-post:aligning-ui-to-user-expectations-to-increase-conversion-rate',
  },
  {
    id: 'fallback-ghostty',
    index: '03',
    title: 'Ghostty: turned the terminal into my design workflow',
    description: 'Experiment',
    page: 'cms-post:ghostty-turned-terminal-into-my-design-workflow',
  },
  {
    id: 'fallback-flowchart',
    index: '04',
    title: 'Flowchart: tech sharing session',
    description: 'Experiment',
    page: 'cms-post:what-is-flowchart',
  },
].map((item) => ({
  ...item,
  preview: PREVIEW_BY_TITLE.test(item.title),
}));

const sortWithPinnedFirst = (posts: CmsPost[]) => {
  const pinned = posts.filter((post) => post.slug === PINNED_FIRST_SLUG);
  const rest = posts.filter((post) => post.slug !== PINNED_FIRST_SLUG);
  return [...pinned, ...rest];
};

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

  const animateIndex = padIndex(items.length + 1);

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

      <article className="showcase-item" id="showcase-animate">
        <header className="showcase-item-header">
          <div className="showcase-item-heading">
            <span className="showcase-item-index">{animateIndex}</span>
            <h2 className="showcase-item-title">
              <button
                type="button"
                className="showcase-item-title-btn"
                onClick={() => onPageChange?.('animate-experiments')}
              >
                Animate
              </button>
            </h2>
          </div>
          <ShowcaseDesc
            hint="Click to read"
            onHintClick={() => onPageChange?.('animate-experiments')}
          >
            Animation experiment
          </ShowcaseDesc>
        </header>
      </article>
    </div>
  );
}
