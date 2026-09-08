import { useEffect, useState } from 'react';
import { ThinkingOrb } from 'thinking-orbs';
import { hasSanityConfig, sanityClient } from '../lib/sanity';

interface FeaturedWritingCardProps {
  onPageChange?: (page: string | null) => void;
}

interface FeaturedWriting {
  title: string;
  year: string;
  page: string;
  reactKey: string;
}

interface CmsWriting {
  _id?: string;
  title?: string;
  publishedAt?: string;
  slug?: string;
}

const FALLBACK_WRITINGS: FeaturedWriting[] = [
  {
    reactKey: 'fallback-ghostty',
    title: 'Ghostty: turned the terminal into my design workflow',
    year: '2026',
    page: 'cms-post:ghostty-turned-terminal-into-my-design-workflow',
  },
  {
    reactKey: 'fallback-flowchart',
    title: 'Flowchart: tech sharing session',
    year: '2023',
    page: 'cms-post:what-is-flowchart',
  },
];

const formatYear = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return String(date.getUTCFullYear());
};

export default function FeaturedWritingCard({ onPageChange }: FeaturedWritingCardProps) {
  const [writings, setWritings] = useState<FeaturedWriting[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sanityClient || !hasSanityConfig) {
      setWritings(FALLBACK_WRITINGS);
      setIsLoading(false);
      return;
    }

    const query = `*[_type == "post"
      && category in ["Writing", "Experiment"]
      && defined(slug.current)
      && !(_id in path("drafts.**"))
    ] | order(coalesce(publishedAt, _createdAt) desc)[0...2]{
      _id,
      title,
      publishedAt,
      "slug": slug.current
    }`;

    let cancelled = false;

    sanityClient
      .fetch<CmsWriting[]>(query)
      .then((items) => {
        if (cancelled) return;
        if (!items?.length) {
          setWritings(FALLBACK_WRITINGS);
          return;
        }
        setWritings(
          items
            .filter((item) => item.title && item.slug)
            .map((item, index) => ({
              reactKey: item._id || item.slug || `writing-${index}`,
              title: item.title!,
              year: formatYear(item.publishedAt) || '—',
              page: `cms-post:${item.slug}`,
            })),
        );
      })
      .catch(() => {
        if (!cancelled) setWritings(FALLBACK_WRITINGS);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="featured-writing-stack">
        <div className="project-card project-card--loading" role="status" aria-live="polite">
          <span className="project-card-orb" aria-hidden="true">
            {/* Visual 32px via CSS; package only ships 20 / 64. */}
            <ThinkingOrb state="listening" size={64} theme="light" />
          </span>
          <p className="project-card-loading-text">
            Please wait. I&apos;m loading the content.
          </p>
        </div>
      </div>
    );
  }

  if (!writings.length) return null;

  return (
    <div className="featured-writing-stack">
      {writings.map((writing) => (
        <button
          key={writing.reactKey}
          type="button"
          className="project-card"
          onClick={() => onPageChange?.(writing.page)}
        >
          <div className="project-card-content">
            <span className="project-card-meta">
              <span className="project-card-label">Writing</span>
              <span className="project-card-year">{writing.year}</span>
            </span>
            <h2 className="project-card-title">{writing.title}</h2>
          </div>
          <span className="project-card-arrow" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </span>
        </button>
      ))}
    </div>
  );
}
