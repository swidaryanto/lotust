import { useRef, type CSSProperties, type MouseEvent } from 'react';
import OpenLabButton from './OpenLabButton';
import LabMoment from './LabMoment';
import { useOnceVisible } from './useOnceVisible';
import { useStripDrift } from './useStripDrift';
import './ProjectStrips.css';

interface HomeShowcaseProps {
  onPageChange?: (page: string | null) => void;
}

const MELAKA_SLUG = 'designing-and-building-melaka-internal-tools-after-2-years-on-retool';
const CATALOG_SLUG = 'aligning-ui-to-user-expectations-to-increase-conversion-rate';
const GHOSTTY_SLUG = 'ghostty-terminal-new-experience';
const FLOWCHART_SLUG = 'what-is-flowchart';
const HERO_PHOTO = '/hero/ghibli-coast.png';
// Strip drift is off for now: moving tiles can make it unclear what to click.
// Set to true to turn the slow sideways drift back on.
const DRIFT_ENABLED = false;
// One width for every visible tile, so each strip reads as an even row.
const TILE_WIDTH = 240;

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
  /** Background image path, cropped to fill the tile. */
  image?: string;
  /** Which part of the image shows, e.g. 'right bottom'. */
  imagePosition?: string;
  page?: string;
  /** Direct URL. External sites open in a new tab. */
  href?: string;
}

interface StripSpec {
  id: string;
  title: string;
  meta: string;
  /** When set, the strip shows this one paragraph instead of a list of rows. */
  paragraph?: string;
  page?: string;
  /** Link to another site, opened in a new tab. */
  href?: string;
  mutedLabel?: boolean;
  lead?: boolean;
  /** Keep the strip in code but leave it off the page. */
  hidden?: boolean;
  tiles: TileSpec[];
}

const directLink = (href: string) =>
  href.startsWith('/') ? { href } : { href, target: '_blank', rel: 'noopener' };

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

/* A small app-style icon beside each main section title */
const SECTION_ICONS: Record<string, string> = {
  melaka: 'project-icon--melaka',
  odoo: 'project-icon--odoo',
  lab: 'project-icon--lab',
};

const MELAKA_TILES: TileSpec[] = [
  {
    id: 'melaka-tooling',
    title: 'Moved internal tools off Retool',
    detail: 'saves about $4,000 a year',
    width: TILE_WIDTH,
    background: '#0083db',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.85)',
    titleSize: 13,
    regular: true,
    page: MELAKA_PAGE,
  },
  {
    id: 'melaka-revenue',
    title: 'Redesigned the online catalog',
    detail: 'partner brands grew revenue 200% in 4 months',
    width: TILE_WIDTH,
    background: '#0083db',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.85)',
    titleSize: 13,
    regular: true,
    page: `cms-post:${CATALOG_SLUG}`,
  },
];

const ODOO_TILES: TileSpec[] = [
  {
    id: 'odoo-components',
    title: 'Rebuilt Odoo\'s UI in Figma',
    detail: 'Reusable forms, buttons and layouts',
    width: TILE_WIDTH,
    background: '#714b67',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.78)',
    titleSize: 13,
    regular: true,
  },
  {
    id: 'odoo-stories',
    title: 'Designs ready before dev planning',
    detail: 'designs ready for 60 of 62 ERP stories',
    width: TILE_WIDTH,
    background: '#714b67',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.78)',
    titleSize: 13,
    regular: true,
  },
  {
    id: 'odoo-orca',
    title: 'Built with Claude in Orca',
    detail: 'by prompting and iterating, no ready-made skill',
    width: TILE_WIDTH,
    background: '#714b67',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.78)',
    titleSize: 13,
    regular: true,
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
    width: TILE_WIDTH,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
    page: `cms-post:${GHOSTTY_SLUG}`,
  },
  {
    id: 'notes-flowchart',
    title: 'Flowchart: tech sharing session',
    width: TILE_WIDTH,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
    page: `cms-post:${FLOWCHART_SLUG}`,
  },
  {
    id: 'notes-dither',
    title: 'Dither on hover',
    detail: 'Type, pixels, and motion.',
    width: TILE_WIDTH,
    background: '#f3f1ec',
    color: '#111111',
    titleSize: 13,
    regular: true,
    href: '/dither.html',
  },
];

const LAB_URL = 'https://lab.widaryanto.com';

// Side products, built outside the day job. Every tile opens the lab.
const LAB_TILES: TileSpec[] = [
  {
    id: 'lab-brim',
    title: 'Brim: a Dynamic Island for the Mac',
    detail: 'voice typing went from about 10s to 2–3s to send',
    width: TILE_WIDTH,
    background: '#000000',
    color: '#ffffff',
    detailColor: 'rgba(255, 255, 255, 0.72)',
    titleSize: 13,
    regular: true,
    href: `${LAB_URL}/brim/`,
  },
  {
    id: 'lab-tomat',
    title: 'Tomat: a Pomodoro timer for the menu bar',
    detail: 'macOS app, designed and built',
    width: TILE_WIDTH,
    background: '#f5ede3',
    color: '#111111',
    detailColor: '#5c5c5c',
    titleSize: 13,
    regular: true,
    href: LAB_URL,
  },
  {
    id: 'lab-mdtoppt',
    title: 'mdtoppt: Markdown to slides',
    detail: 'live web app with PPTX export',
    width: TILE_WIDTH,
    background: '#e8f0e9',
    color: '#111111',
    detailColor: '#5c5c5c',
    titleSize: 13,
    regular: true,
    href: LAB_URL,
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

  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const loop = useStripDrift(stripRef, trackRef, DRIFT_ENABLED);

  const renderTile = (tile: TileSpec, clone: boolean) => {
    const key = clone ? `${tile.id}-clone` : tile.id;
    // Clones only fill the drift loop: hidden from screen readers and skipped by Tab.
    const tileAttrs = clone ? { 'aria-hidden': true } : { 'data-tile': '' };
    const href = tile.href ?? strip.href;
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
        {tile.image ? (
          <img
            className="tile-media"
            src={tile.image}
            alt=""
            width={1200}
            height={835}
            decoding="async"
            loading="lazy"
            style={tile.imagePosition ? { objectPosition: tile.imagePosition } : undefined}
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

    if (href) {
      return (
        <a
          key={key}
          {...tileAttrs}
          tabIndex={clone ? -1 : undefined}
          className="tile"
          style={style}
          {...directLink(href)}
        >
          {face}
        </a>
      );
    }

    if (!destination) {
      return (
        <article key={key} {...tileAttrs} className="tile" style={style}>
          {face}
        </article>
      );
    }

    return (
      <a
        key={key}
        {...tileAttrs}
        tabIndex={clone ? -1 : undefined}
        className="tile"
        style={style}
        href={pageHref(destination)}
        onClick={(event) => followPageLink(event, destination, onPageChange)}
      >
        {face}
      </a>
    );
  };

  const labelClass = strip.mutedLabel ? 'project-label project-label--muted' : 'project-label';
  const label = (
    <>
      <span className="project-name">{strip.title}</span>
      <span className="project-label-dot" aria-hidden="true">·</span>
      <span className={strip.id === 'lab' ? 'project-label-meta dither-highlight' : 'project-label-meta'}>
        {strip.meta}
        {strip.id === 'lab' && <span className="lab-label-arrow" aria-hidden="true"> ↗</span>}
      </span>
    </>
  );

  return (
    <section
      className={strip.lead ? 'project project--lead' : 'project'}
      id={strip.id}
      ref={ref}
      aria-labelledby={`${strip.id}-label`}
    >
      <h2 className={labelClass} id={`${strip.id}-label`}>
        {SECTION_ICONS[strip.id] ? (
          <span className={`project-icon ${SECTION_ICONS[strip.id]}`} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        ) : null}
        {strip.href ? (
          <a className="project-label-link" href={strip.href} target="_blank" rel="noopener">
            {label}
          </a>
        ) : strip.page ? (
          <a
            className="project-label-link"
            href={pageHref(strip.page)}
            onClick={(event) => followPageLink(event, strip.page as string, onPageChange)}
          >
            {label}
          </a>
        ) : SECTION_ICONS[strip.id] ? (
          <span className="project-label-copy">{label}</span>
        ) : (
          label
        )}
      </h2>
      {strip.id === 'lab' && strip.href && <OpenLabButton href={strip.href} />}
      {/* Phones: a plain list, no boxes. A small dot in the project's colour marks each line. */}
      {strip.paragraph ? (
        <p className="project-paragraph">{strip.paragraph}</p>
      ) : (
      <ul
        className="project-card"
        style={{ '--dot': strip.tiles[0]?.background } as CSSProperties}
      >
        {strip.tiles.map((tile) => {
          const href = tile.href ?? strip.href;
          const destination = tile.page ?? strip.page;
          const body = (
            <>
              {strip.id === 'lab' && tile.title.includes(': ') ? (
                // Lab rows: one line, name then what it is, like "Brim · a Dynamic Island for the Mac"
                <span className="project-card-text project-card-text--inline">
                  <span className="project-card-title">{tile.title.split(': ')[0]}</span>
                  <span className="project-card-detail">
                    {tile.title.split(': ').slice(1).join(': ')}
                  </span>
                </span>
              ) : (
              <span className={tile.id === 'notes-dither' ? 'project-card-text project-card-text--inline' : 'project-card-text'}>
                <span className="project-card-title">{tile.title}</span>
                {tile.detail ? (
                  <span className="project-card-detail">
                    {tile.detail}
                  </span>
                ) : null}
              </span>
              )}
              <LabMoment id={tile.id} />
              {href || destination ? (
                <span className="project-card-chevron" aria-hidden="true">
                  {href && !href.startsWith('/') ? '↗' : '›'}
                </span>
              ) : null}
            </>
          );
          return (
            <li key={tile.id}>
              {href ? (
                <a className="project-card-row" {...directLink(href)}>
                  {body}
                </a>
              ) : destination ? (
                <a
                  className="project-card-row"
                  href={pageHref(destination)}
                  onClick={(event) => followPageLink(event, destination, onPageChange)}
                >
                  {body}
                </a>
              ) : (
                <div className="project-card-row">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      )}
      <div className="project-strip" ref={stripRef} data-drift={loop || undefined}>
        <div className="project-strip-track" ref={trackRef}>
          {strip.tiles.map((tile) => renderTile(tile, false))}
          {loop ? strip.tiles.map((tile) => renderTile(tile, true)) : null}
        </div>
      </div>
    </section>
  );
}

const STRIPS: StripSpec[] = [
  {
    id: 'melaka',
    title: 'Melaka',
    meta: 'B2B catalog and internal tools',
    page: MELAKA_PAGE,
    lead: true,
    tiles: MELAKA_TILES,
  },
  {
    id: 'odoo',
    title: 'Odoo Design System',
    meta: 'Figma library for our ERP',
    tiles: ODOO_TILES,
    paragraph:
      'I keep expanding the Figma library with Claude as our ERP grows. Engineers use it to see how each component should look and behave.',
  },
  {
    id: 'brands',
    title: 'Build Site 0 → 1',
    meta: 'D2C websites and ops dashboard',
    hidden: true,
    tiles: BRAND_TILES,
  },
  {
    id: 'lab',
    title: 'Lab',
    meta: 'Side products I build with AI',
    href: LAB_URL,
    tiles: LAB_TILES,
  },
  {
    id: 'notes',
    title: 'Notes',
    meta: 'Writing',
    tiles: NOTES_TILES,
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
