import { useEffect, useState } from 'react';
import { ThinkingOrb } from 'thinking-orbs';
import { hasSanityConfig, sanityClient } from '../lib/sanity';

interface FeaturedProjectCardProps {
  onPageChange?: (page: string | null) => void;
}

interface FeaturedProject {
  title: string;
  year: string;
  page: string;
}

interface CmsProject {
  title?: string;
  publishedAt?: string;
  slug?: string;
}

const FALLBACK_PROJECT: FeaturedProject = {
  title: 'Aligning UI to User Expectations to Increase Conversion Rate',
  year: '2024',
  page: 'cms-post:aligning-ui-to-user-expectations-to-increase-conversion-rate',
};

const formatYear = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return String(date.getUTCFullYear());
};

export default function FeaturedProjectCard({ onPageChange }: FeaturedProjectCardProps) {
  const [project, setProject] = useState<FeaturedProject | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sanityClient || !hasSanityConfig) {
      setProject(FALLBACK_PROJECT);
      setIsLoading(false);
      return;
    }

    const query = `*[_type == "post"
      && category == "Project"
      && defined(slug.current)
      && !(_id in path("drafts.**"))
    ] | order(coalesce(publishedAt, _createdAt) desc)[0]{
      title,
      publishedAt,
      "slug": slug.current
    }`;

    let cancelled = false;

    sanityClient
      .fetch<CmsProject | null>(query)
      .then((item) => {
        if (cancelled) return;
        if (!item?.title || !item.slug) {
          setProject(FALLBACK_PROJECT);
          return;
        }
        setProject({
          title: item.title,
          year: formatYear(item.publishedAt) || FALLBACK_PROJECT.year,
          page: `cms-post:${item.slug}`,
        });
      })
      .catch(() => {
        if (!cancelled) setProject(FALLBACK_PROJECT);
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
      <div className="project-card project-card--loading" role="status" aria-live="polite">
        <span className="project-card-orb" aria-hidden="true">
          {/* Visual 32px via CSS; package only ships 20 / 64. */}
          <ThinkingOrb state="listening" size={64} theme="light" />
        </span>
        <p className="project-card-loading-text">
          Please wait. I&apos;m loading the content.
        </p>
      </div>
    );
  }

  if (!project) return null;

  return (
    <button
      type="button"
      className="project-card"
      onClick={() => onPageChange?.(project.page)}
    >
      <div className="project-card-content">
        <span className="project-card-meta">
          <span className="project-card-label">Project</span>
          <span className="project-card-year">{project.year}</span>
        </span>
        <h2 className="project-card-title">{project.title}</h2>
      </div>
      <span className="project-card-arrow" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17L17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </span>
    </button>
  );
}
