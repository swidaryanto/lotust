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

const FALLBACK_ITEMS: ShowcaseItem[] = [
  {
    id: 'fallback-promo',
    index: '01',
    title: 'Aligning UI to User Expectations to Increase Conversion Rate',
    description: 'Project',
    page: 'cms-post:aligning-ui-to-user-expectations-to-increase-conversion-rate',
  },
  {
    id: 'fallback-ghostty',
    index: '02',
    title: 'Ghostty: Turned Terminal into My Design Workflow',
    description: 'Experiment',
    page: 'cms-post:ghostty-turned-terminal-into-my-design-workflow',
  },
  {
    id: 'fallback-flowchart',
    index: '03',
    title: 'Flowchart - Tech Sharing Session',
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

  return (
    <div className="home-showcase">
      {items.map((item) => (
        <article key={item.id} className="showcase-item" id={`showcase-${item.id}`}>
          <header className="showcase-item-header">
            <div className="showcase-item-heading">
              <span className="showcase-item-index">{item.index}</span>
              <h2 className="showcase-item-title">{item.title}</h2>
            </div>
            <p className="showcase-item-desc">{item.description}</p>
          </header>

          <button
            type="button"
            className={item.preview ? 'showcase-item-surface showcase-item-surface--media' : 'showcase-item-surface'}
            onClick={() => onPageChange?.(item.page)}
            aria-label={`Open ${item.title}`}
          >
            {item.preview ? (
              <>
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
              </>
            ) : (
              <span className="showcase-item-surface-label">{item.title}</span>
            )}
          </button>
        </article>
      ))}
    </div>
  );
}
