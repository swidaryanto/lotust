import { useEffect, useState } from 'react';
import { hasSanityConfig, sanityClient } from '../lib/sanity';
import { useOnceVisible } from './useOnceVisible';
import './ProjectStrips.css';

interface HomeShowcaseProps {
  onPageChange?: (page: string | null) => void;
}

interface CmsPost {
  _id: string;
  title?: string;
  subtitle?: string;
  category?: string;
  slug?: string;
}

const PINNED_FIRST_SLUG = 'designing-and-building-melaka-internal-tools-after-2-years-on-retool';
const HERO_PHOTO = '/hero/ghibli-coast.png';

interface TileSpec {
  id: string;
  title: string;
  detail?: string;
  width: number;
  background: string;
  color: string;
  detailColor?: string;
  titleSize: number;
  regular?: boolean;
  center?: boolean;
  photo?: boolean;
}

interface StripSpec {
  id: string;
  title: string;
  meta: string;
  page?: string;
  tiles: TileSpec[];
}

const MELAKA_TILES: TileSpec[] = [
  {
    id: 'melaka-name',
    title: 'Melaka',
    width: 200,
    background: '#e8e6e1',
    color: '#111111',
    titleSize: 18,
  },
  {
    id: 'melaka-mark',
    title: 'M',
    width: 140,
    background: '#d4d0c8',
    color: '#111111',
    titleSize: 28,
    center: true,
  },
  {
    id: 'melaka-ops',
    title: 'Ops platform',
    detail: 'Figma and Claude Code',
    width: 280,
    background: '#fafaf9',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.8)',
    titleSize: 14,
    photo: true,
  },
  {
    id: 'melaka-quote',
    title: 'Cut about $4,000 a year in tooling.',
    width: 220,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
  },
  {
    id: 'melaka-crop',
    title: 'Mela…',
    width: 180,
    background: '#c9c4b8',
    color: '#111111',
    titleSize: 32,
  },
];

const BRAND_TILES: TileSpec[] = [
  {
    id: 'brands-name',
    title: 'Brands',
    width: 180,
    background: '#1f1a2e',
    color: '#e8e4f0',
    titleSize: 16,
  },
  {
    id: 'brands-script',
    title: 'Apps Script',
    detail: 'Flags duplicates in seconds on sheets that took over 10 minutes to load',
    width: 260,
    background: '#2a1b5e',
    color: '#c9c4e8',
    detailColor: '#9faad0',
    titleSize: 14,
  },
  {
    id: 'brands-sites',
    title: 'Three brand sites',
    detail: 'Mobile responsive, from zero to launch',
    width: 240,
    background: '#9faad0',
    color: '#1a1430',
    detailColor: '#2a1b5e',
    titleSize: 14,
  },
  {
    id: 'brands-luxcrime',
    title: 'Luxcrime',
    width: 160,
    background: '#ede9f7',
    color: '#111111',
    titleSize: 13,
  },
  {
    id: 'brands-boho',
    title: 'Bohopanna',
    width: 200,
    background: '#3d2e6b',
    color: '#e8e4f0',
    titleSize: 14,
  },
];

const BETWEEN_TILES: TileSpec[] = [
  {
    id: 'between-tomat',
    title: 'Tomat',
    detail: 'macOS app I designed and built',
    width: 200,
    background: '#f5ede3',
    color: '#111111',
    detailColor: '#8a8a8a',
    titleSize: 16,
  },
  {
    id: 'between-mdtoppt',
    title: 'mdtoppt',
    detail: 'Web app. Markdown to decks.',
    width: 240,
    background: '#e8f0e9',
    color: '#111111',
    detailColor: '#8a8a8a',
    titleSize: 16,
  },
  {
    id: 'between-merchanto',
    title: 'Merchanto',
    detail: 'Design system at Hypefast',
    width: 220,
    background: '#111111',
    color: '#fafaf9',
    detailColor: '#8a8a8a',
    titleSize: 14,
  },
  {
    id: 'between-research',
    title: 'AI assisted UX research',
    detail: 'DeepSeek and Claude',
    width: 260,
    background: '#fafaf9',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.8)',
    titleSize: 14,
    photo: true,
  },
];

const markFirstViewportTiles = (strip: HTMLElement) => {
  const tiles = strip.querySelectorAll<HTMLElement>('[data-tile]');
  const right = window.innerWidth;
  let index = 0;

  tiles.forEach((tile) => {
    const rect = tile.getBoundingClientRect();
    const inFirstViewport = rect.left < right - 1 && rect.right > 0;
    if (inFirstViewport && index < 6) {
      tile.dataset.cascade = 'true';
      tile.style.setProperty('--i', String(index));
      index += 1;
    }
  });
};

function ProjectStrip({
  strip,
  onPageChange,
}: {
  strip: StripSpec;
  onPageChange?: (page: string | null) => void;
}) {
  const ref = useOnceVisible<HTMLElement>(markFirstViewportTiles);

  return (
    <section className="project" ref={ref} aria-labelledby={`${strip.id}-label`}>
      <h2 className="project-label" id={`${strip.id}-label`}>
        {strip.page ? (
          <button
            type="button"
            className="project-label-link"
            onClick={() => onPageChange?.(strip.page ?? null)}
          >
            <span className="project-name">{strip.title}</span>
            <span className="project-label-dot" aria-hidden="true">·</span>
            <span className="project-label-meta">{strip.meta}</span>
          </button>
        ) : (
          <>
            <span className="project-name">{strip.title}</span>
            <span className="project-label-dot" aria-hidden="true">·</span>
            <span className="project-label-meta">{strip.meta}</span>
          </>
        )}
      </h2>
      <div className="project-strip">
        {strip.tiles.map((tile) => (
          <article
            key={tile.id}
            data-tile=""
            className={tile.center ? 'tile tile--center' : 'tile'}
            style={{
              width: tile.width,
              background: tile.background,
              color: tile.color,
            }}
          >
            {tile.photo ? (
              <img className="tile-media" src={HERO_PHOTO} alt="" width={1672} height={941} />
            ) : null}
            <p
              className={tile.regular ? 'tile-title tile-title--regular' : 'tile-title'}
              style={{ fontSize: tile.titleSize }}
            >
              {tile.title}
            </p>
            {tile.detail ? (
              <p className="tile-detail" style={{ color: tile.detailColor }}>
                {tile.detail}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function HomeShowcase({ onPageChange }: HomeShowcaseProps) {
  const [melakaPage, setMelakaPage] = useState(`cms-post:${PINNED_FIRST_SLUG}`);

  useEffect(() => {
    if (!sanityClient || !hasSanityConfig) return;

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
        if (cancelled || !posts?.length) return;
        const pinned = posts.find((post) => post.slug === PINNED_FIRST_SLUG);
        if (pinned?.slug) setMelakaPage(`cms-post:${pinned.slug}`);
      })
      .catch(() => {
        // Strips stay on the known Melaka article route.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const strips: StripSpec[] = [
    {
      id: 'melaka',
      title: 'Melaka',
      meta: 'Internal platform at Hypefast',
      page: melakaPage,
      tiles: MELAKA_TILES,
    },
    {
      id: 'brands',
      title: 'Brand sites and Brands',
      meta: 'D2C websites and ops dashboard',
      tiles: BRAND_TILES,
    },
    {
      id: 'between',
      title: 'Between projects',
      meta: 'Tools I design and ship',
      tiles: BETWEEN_TILES,
    },
  ];

  return (
    <div className="projects" id="work">
      {strips.map((strip) => (
        <ProjectStrip key={strip.id} strip={strip} onPageChange={onPageChange} />
      ))}
    </div>
  );
}
