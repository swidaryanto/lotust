import { useEffect, useState, type MouseEvent } from 'react';
import { hasSanityConfig, sanityClient, urlFor } from '../lib/sanity';
import { useOnceVisible } from './useOnceVisible';
import './ProjectStrips.css';

interface HomeShowcaseProps {
  onPageChange?: (page: string | null) => void;
}

interface CoverImage {
  asset?: {
    _ref?: string;
  };
}

interface CmsPost {
  _id: string;
  title?: string;
  slug?: string;
  mainImage?: CoverImage | null;
  cover?: CoverImage | null;
  coverImage?: CoverImage | null;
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
  page?: string;
  imageUrl?: string;
}

interface StripSpec {
  id: string;
  title: string;
  meta: string;
  page?: string;
  mutedLabel?: boolean;
  tiles: TileSpec[];
}

const NOTES_FALLBACK: CmsPost[] = [
  {
    _id: 'fallback-ghostty',
    title: 'Ghostty: terminal new experience',
    slug: 'ghostty-terminal-new-experience',
  },
  {
    _id: 'fallback-conversion',
    title: 'Aligning UI to user expectations to increase conversion rate',
    slug: 'aligning-ui-to-user-expectations-to-increase-conversion-rate',
  },
  {
    _id: 'fallback-flowchart',
    title: 'Flowchart: tech sharing session',
    slug: 'what-is-flowchart',
  },
];

const pageHref = (page: string) => `/?page=${encodeURIComponent(page)}`;

const followPageLink = (
  event: MouseEvent<HTMLAnchorElement>,
  page: string,
  onPageChange?: (next: string | null) => void,
) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  event.preventDefault();
  onPageChange?.(page);
};

const coverFromPost = (post: CmsPost) => {
  const source = [post.mainImage, post.cover, post.coverImage].find((image) => image?.asset?._ref);
  if (!source?.asset?._ref) return undefined;
  const built = urlFor(source);
  if (!built) return undefined;
  return built.width(640).fit('max').auto('format').url() || undefined;
};

const toNotesTile = (post: CmsPost): TileSpec | null => {
  if (!post.slug || post.slug === PINNED_FIRST_SLUG) return null;
  const imageUrl = coverFromPost(post);
  return {
    id: post._id || post.slug,
    title: post.title?.trim() || post.slug,
    page: `cms-post:${post.slug}`,
    width: imageUrl ? 280 : 260,
    background: imageUrl ? '#111111' : '#f3f1ec',
    color: imageUrl ? '#ffffff' : '#111111',
    titleSize: 14,
    imageUrl,
  };
};

const notesTilesFromPosts = (posts: CmsPost[]) =>
  posts.flatMap((post) => {
    const tile = toNotesTile(post);
    return tile ? [tile] : [];
  });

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

  const labelClass = strip.mutedLabel ? 'project-label project-label--muted' : 'project-label';
  const label = (
    <>
      <span className="project-name">{strip.title}</span>
      <span className="project-label-dot" aria-hidden="true">·</span>
      <span className="project-label-meta">{strip.meta}</span>
    </>
  );

  return (
    <section className="project" ref={ref} aria-labelledby={`${strip.id}-label`}>
      <h2 className={labelClass} id={`${strip.id}-label`}>
        {strip.page ? (
          <a
            className="project-label-link"
            href={pageHref(strip.page)}
            onClick={(event) => followPageLink(event, strip.page as string, onPageChange)}
          >
            {label}
          </a>
        ) : (
          label
        )}
      </h2>
      <div className="project-strip">
        {strip.tiles.map((tile) => {
          const destination = tile.page ?? strip.page;
          const className = tile.center ? 'tile tile--center' : 'tile';
          const style = {
            width: tile.width,
            background: tile.background,
            color: tile.color,
          };
          const media = tile.imageUrl ?? (tile.photo ? HERO_PHOTO : null);
          const face = (
            <>
              {media ? (
                <img
                  className="tile-media"
                  src={media}
                  alt=""
                  width={tile.imageUrl ? 640 : 1672}
                  height={tile.imageUrl ? 384 : 941}
                  decoding="async"
                  loading={tile.imageUrl ? 'lazy' : undefined}
                />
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
            </>
          );

          if (!destination) {
            return (
              <article key={tile.id} data-tile="" className={className} style={style}>
                {face}
              </article>
            );
          }

          return (
            <a
              key={tile.id}
              data-tile=""
              className={className}
              style={style}
              href={pageHref(destination)}
              onClick={(event) => followPageLink(event, destination, onPageChange)}
            >
              {face}
            </a>
          );
        })}
      </div>
    </section>
  );
}

export default function HomeShowcase({ onPageChange }: HomeShowcaseProps) {
  const [melakaPage, setMelakaPage] = useState(`cms-post:${PINNED_FIRST_SLUG}`);
  const [notesTiles, setNotesTiles] = useState<TileSpec[] | null>(() =>
    hasSanityConfig ? null : notesTilesFromPosts(NOTES_FALLBACK),
  );

  useEffect(() => {
    if (!sanityClient || !hasSanityConfig) return;

    const query = `*[_type == "post"
      && defined(slug.current)
      && !(_id in path("drafts.**"))
    ] | order(coalesce(publishedAt, _createdAt) desc){
      _id,
      title,
      mainImage,
      cover,
      coverImage,
      "slug": slug.current
    }`;

    let cancelled = false;

    sanityClient
      .fetch<CmsPost[]>(query)
      .then((posts) => {
        if (cancelled) return;
        const published = posts ?? [];
        const pinned = published.find((post) => post.slug === PINNED_FIRST_SLUG);
        if (pinned?.slug) setMelakaPage(`cms-post:${pinned.slug}`);
        setNotesTiles(notesTilesFromPosts(published));
      })
      .catch(() => {
        if (!cancelled) setNotesTiles(notesTilesFromPosts(NOTES_FALLBACK));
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
    ...(notesTiles?.length
      ? [
          {
            id: 'notes',
            title: 'Notes',
            meta: 'Writing',
            mutedLabel: true,
            tiles: notesTiles,
          },
        ]
      : []),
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
