import { type CSSProperties, type MouseEvent } from 'react';
import { useOnceVisible } from './useOnceVisible';
import './ProjectStrips.css';

interface HomeShowcaseProps {
  onPageChange?: (page: string | null) => void;
}

const MELAKA_SLUG = 'designing-and-building-melaka-internal-tools-after-2-years-on-retool';
const CONVERSION_SLUG = 'aligning-ui-to-user-expectations-to-increase-conversion-rate';
const GHOSTTY_SLUG = 'ghostty-terminal-new-experience';
const FLOWCHART_SLUG = 'what-is-flowchart';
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
  padding?: string;
  photo?: boolean;
  page?: string;
}

interface StripSpec {
  id: string;
  title: string;
  meta: string;
  page?: string;
  mutedLabel?: boolean;
  lead?: boolean;
  /** Keep the strip in code but leave it off the page. */
  hidden?: boolean;
  tiles: TileSpec[];
}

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

const MELAKA_PAGE = `cms-post:${MELAKA_SLUG}`;

const MELAKA_TILES: TileSpec[] = [
  {
    id: 'melaka-tooling',
    title: 'Cut about $4,000 a year in tooling.',
    width: 220,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
    page: MELAKA_PAGE,
  },
  {
    id: 'melaka-conversion',
    title: 'Aligning UI to user expectations to increase conversion rate',
    width: 260,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
    page: `cms-post:${CONVERSION_SLUG}`,
  },
];

const BRAND_TILES: TileSpec[] = [
  {
    id: 'brands-retail',
    title: 'Retail Ops Dashboard',
    width: 193,
    background: '#1f1a2e',
    color: '#e8e4f0',
    titleSize: 14,
    padding: '16px 32px 16px 16px',
  },
  {
    id: 'brands-boho',
    title: 'Bohopanna',
    width: 200,
    background: '#e8dcd0',
    color: '#393939',
    titleSize: 14,
  },
  {
    id: 'brands-cessa',
    title: 'Cessa',
    width: 188,
    background: '#a7ddf7',
    color: '#1a1430',
    titleSize: 14,
  },
  {
    id: 'brands-luxcrime',
    title: 'Luxcrime',
    width: 180,
    background: '#973455',
    color: '#e5e5e5',
    titleSize: 13,
  },
];

const NOTES_TILES: TileSpec[] = [
  {
    id: 'notes-ghostty',
    title: 'Ghostty: terminal new experience',
    width: 260,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
    page: `cms-post:${GHOSTTY_SLUG}`,
  },
  {
    id: 'notes-flowchart',
    title: 'Flowchart: tech sharing session',
    width: 260,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
    page: `cms-post:${FLOWCHART_SLUG}`,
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
    detailColor: 'var(--muted)',
    titleSize: 16,
  },
  {
    id: 'between-mdtoppt',
    title: 'mdtoppt',
    detail: 'Web app. Markdown to decks.',
    width: 240,
    background: '#e8f0e9',
    color: '#111111',
    detailColor: 'var(--muted)',
    titleSize: 16,
  },
  {
    id: 'between-merchanto',
    title: 'Merchanto',
    detail: 'Design system at Hypefast',
    width: 220,
    background: '#111111',
    color: '#fafaf9',
    // #8a8a8a is 5.47:1 on this tile. --muted (#6b6b6b) falls to 3.54:1.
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
    <section
      className={strip.lead ? 'project project--lead' : 'project'}
      ref={ref}
      aria-labelledby={`${strip.id}-label`}
    >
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
          const style: CSSProperties = {
            width: tile.width,
            background: tile.background,
            color: tile.color,
            ...(tile.padding ? { padding: tile.padding } : {}),
          };
          const face = (
            <>
              {tile.photo ? (
                <img
                  className="tile-media"
                  src={HERO_PHOTO}
                  alt=""
                  width={1672}
                  height={941}
                  decoding="async"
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
              <article key={tile.id} data-tile="" className="tile" style={style}>
                {face}
              </article>
            );
          }

          return (
            <a
              key={tile.id}
              data-tile=""
              className="tile"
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

const STRIPS: StripSpec[] = [
  {
    id: 'melaka',
    title: 'Melaka',
    meta: 'Internal platform & Online Catalog at Hypefast',
    page: MELAKA_PAGE,
    lead: true,
    tiles: MELAKA_TILES,
  },
  {
    id: 'brands',
    title: 'Build Site 0 → 1',
    meta: 'D2C websites and ops dashboard',
    hidden: true,
    tiles: BRAND_TILES,
  },
  {
    id: 'notes',
    title: 'Notes',
    meta: 'Writing',
    tiles: NOTES_TILES,
  },
  {
    id: 'between',
    title: 'Between projects',
    meta: 'Tools I design and ship',
    hidden: true,
    tiles: BETWEEN_TILES,
  },
];

export default function HomeShowcase({ onPageChange }: HomeShowcaseProps) {
  return (
    <div className="projects" id="work">
      {STRIPS.filter((strip) => !strip.hidden).map((strip) => (
        <ProjectStrip key={strip.id} strip={strip} onPageChange={onPageChange} />
      ))}
    </div>
  );
}
