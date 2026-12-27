import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { sanityFetch, urlFor } from '../lib/sanity';
import { useOnceVisible } from './useOnceVisible';
import PromoVisibility from './PromoVisibility';
import PageLoading from './PageLoading';
import ZoomImage from './ZoomImage';
import './Hero.css';
import './CasePage.css';

interface CmsPostPageProps {
  slug: string;
  onBack: () => void;
}

interface PortableTextSpan {
  _type: 'span';
  _key?: string;
  text: string;
  marks?: string[];
}

interface PortableTextMarkDef {
  _key: string;
  _type: string;
  href?: string;
}

interface PortableTextBlock {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: 'bullet' | 'number';
  level?: number;
  children?: PortableTextSpan[];
  asset?: {
    _ref?: string;
  };
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
  markDefs?: PortableTextMarkDef[];
}

interface CoverImage {
  asset?: {
    _ref?: string;
  };
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
}

interface CmsPost {
  _id: string;
  title: string;
  subtitle?: string;
  category?: string;
  mainImage?: CoverImage | null;
  body?: PortableTextBlock[];
}

interface CaseImage {
  key: string;
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

interface CaseSegment {
  key: string;
  kind: 'prose' | 'hero' | 'wide' | 'pair' | 'single';
  prose?: PortableTextBlock[];
  images?: CaseImage[];
}

const MELAKA_SLUG = 'designing-and-building-melaka-internal-tools-after-2-years-on-retool';
const MELAKA_TAGLINE = 'Cut about $4,000 a year in tooling.';
const MELAKA_CREDITS = 'Product design · Figma, Claude Code';
const promoSlug = 'optimizing-promo-visibility-for-melaka-catalog';
const catalogSlug = 'aligning-ui-to-user-expectations-to-increase-conversion-rate';
const defaultDocumentTitle = 'Septian Widaryanto - Senior Product Designer';

const BANNED_LABEL = /^(tl\s*['’`]?\s*dr|the idea|the plan|the challenge|challenge|the solution|solution)$/i;

const isImageBlock = (block: PortableTextBlock) =>
  (block._type === 'image' || block._type === 'imageBlock') && Boolean(block.asset?._ref);

const plainText = (block: PortableTextBlock) =>
  (block.children || []).map((child) => child.text || '').join('').replace(/\s+/g, ' ').trim();

const isDivider = (text: string) => !text || /^[\s\-–—_=·.•]+$/.test(text);

const isBannedLabel = (text: string) => BANNED_LABEL.test(text);

const ledeFromText = (text: string) =>
  text.replace(/^\s*tl\s*['’`]?\s*dr\s*[:.\-–—]?\s*/i, '').replace(/\s+/g, ' ').trim();

const getSafeHref = (href?: string) => {
  if (!href) return null;
  if (href.startsWith('/') || href.startsWith('#') || href.startsWith('?')) return href;

  try {
    const parsed = new URL(href);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return href;
    }
  } catch {
    return null;
  }

  return null;
};

const caseIdentity = (slug: string, post: CmsPost) => {
  const subtitle = post.subtitle?.trim();
  if (slug === MELAKA_SLUG) {
    return {
      meta: 'Melaka · Internal platform',
      tagline: subtitle || MELAKA_TAGLINE,
      credits: MELAKA_CREDITS,
    };
  }

  const title = post.title?.trim() || 'Notes';
  const category = post.category?.trim();
  const colon = title.indexOf(':');
  if (colon > 0 && colon <= 28) {
    const name = title.slice(0, colon).trim();
    const rest = title.slice(colon + 1).trim();
    return {
      meta: category ? `${name} · ${category}` : name,
      tagline: subtitle || rest || title,
      credits: undefined,
    };
  }

  return {
    meta: category || 'Notes',
    tagline: subtitle || title,
    credits: undefined,
  };
};

const takeLede = (blocks: PortableTextBlock[]) => {
  for (const block of blocks) {
    if (block._type !== 'block' || block.listItem) continue;
    if (block.style && block.style !== 'normal') continue;
    const text = plainText(block);
    if (isDivider(text) || isBannedLabel(text)) continue;
    const lede = ledeFromText(text);
    if (!lede) continue;
    return { lede, skipKey: block._key };
  }
  return { lede: '', skipKey: undefined };
};

const sizeFromAssetRef = (ref?: string) => {
  const match = ref?.match(/-(\d+)x(\d+)-/);
  if (!match) return {};
  return { width: Number(match[1]), height: Number(match[2]) };
};

const toCaseImage = (block: PortableTextBlock, title: string): CaseImage | null => {
  const url = urlFor(block)?.width(1600).fit('max').auto('format').url();
  if (!url) return null;
  const caption = block.caption?.trim();
  const fromRef = sizeFromAssetRef(block.asset?._ref);
  return {
    key: block._key || url,
    url,
    alt: block.alt?.trim() || title,
    caption: caption || undefined,
    width: block.width || fromRef.width,
    height: block.height || fromRef.height,
  };
};

const isPortrait = (image: CaseImage) => {
  if (!image.width || !image.height) return false;
  return image.width / image.height < 1.15;
};

const flushImages = (
  images: CaseImage[],
  segments: CaseSegment[],
  heroUsed: { value: boolean },
) => {
  let index = 0;
  while (index < images.length) {
    const current = images[index];
    const next = images[index + 1];
    if (!heroUsed.value) {
      segments.push({ key: `hero-${current.key}`, kind: 'hero', images: [current] });
      heroUsed.value = true;
      index += 1;
      continue;
    }
    if (isPortrait(current) && next && isPortrait(next)) {
      segments.push({ key: `pair-${current.key}`, kind: 'pair', images: [current, next] });
      index += 2;
      continue;
    }
    if (isPortrait(current)) {
      segments.push({ key: `single-${current.key}`, kind: 'single', images: [current] });
      index += 1;
      continue;
    }
    segments.push({ key: `wide-${current.key}`, kind: 'wide', images: [current] });
    index += 1;
  }
};

const buildSegments = (blocks: PortableTextBlock[], title: string, skipKey?: string) => {
  const segments: CaseSegment[] = [];
  const heroUsed = { value: false };
  let prose: PortableTextBlock[] = [];
  let images: CaseImage[] = [];

  const flushProse = () => {
    if (!prose.length) return;
    segments.push({ key: `prose-${prose[0]._key || segments.length}`, kind: 'prose', prose });
    prose = [];
  };

  const flushImageRun = () => {
    if (!images.length) return;
    flushImages(images, segments, heroUsed);
    images = [];
  };

  blocks.forEach((block) => {
    if (skipKey && block._key === skipKey) return;

    if (isImageBlock(block)) {
      flushProse();
      const image = toCaseImage(block, title);
      if (image) images.push(image);
      return;
    }

    if (block._type !== 'block') return;
    const text = plainText(block);
    if (block.listItem) {
      flushImageRun();
      prose.push(block);
      return;
    }
    if (isDivider(text) || isBannedLabel(text)) return;
    flushImageRun();
    prose.push(block);
  });

  flushProse();
  flushImageRun();

  const merged: CaseSegment[] = [];
  segments.forEach((segment) => {
    const previous = merged[merged.length - 1];
    if (segment.kind === 'prose' && previous?.kind === 'prose') {
      previous.prose = [...(previous.prose || []), ...(segment.prose || [])];
      return;
    }
    merged.push(segment);
  });
  return merged;
};

const renderSpans = (spans: PortableTextSpan[] = [], markDefs: PortableTextMarkDef[] = []) =>
  spans.map((span, idx) => {
    const key = span._key || `${idx}-${span.text}`;
    const marks = span.marks || [];
    const markDefsMap = new Map(markDefs.map((def) => [def._key, def]));

    const rendered = marks.reduce<ReactNode>((acc, mark, markIndex) => {
      const markKey = `${key}-${mark}-${markIndex}`;
      if (mark === 'strong') return <strong key={markKey}>{acc}</strong>;
      if (mark === 'em') return <em key={markKey}>{acc}</em>;
      if (mark === 'code') return <code key={markKey} className="case-code">{acc}</code>;

      const markDef = markDefsMap.get(mark);
      if (markDef?._type === 'link') {
        const safeHref = getSafeHref(markDef.href);
        if (!safeHref) return acc;
        const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
        return (
          <a
            key={markKey}
            href={safeHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
          >
            {acc}
          </a>
        );
      }

      return acc;
    }, span.text);

    return <span key={key}>{rendered}</span>;
  });

const renderProse = (blocks: PortableTextBlock[]) => {
  let listBuffer: PortableTextBlock[] = [];
  let listType: 'bullet' | 'number' | null = null;
  const rendered: ReactNode[] = [];

  const flushList = () => {
    if (!listBuffer.length || !listType) return;
    const ListTag = listType === 'number' ? 'ol' : 'ul';
    rendered.push(
      <ListTag key={`list-${rendered.length}`}>
        {listBuffer.map((item, idx) => (
          <li key={item._key || idx}>{renderSpans(item.children, item.markDefs)}</li>
        ))}
      </ListTag>,
    );
    listBuffer = [];
    listType = null;
  };

  blocks.forEach((block, index) => {
    if (block.listItem) {
      if (!listType) listType = block.listItem;
      if (listType !== block.listItem) {
        flushList();
        listType = block.listItem;
      }
      listBuffer.push(block);
      return;
    }

    flushList();
    const key = block._key || `block-${index}`;
    if (block.style && block.style !== 'normal') {
      rendered.push(
        <h2 key={key} className="case-kicker">{renderSpans(block.children, block.markDefs)}</h2>,
      );
      return;
    }
    rendered.push(<p key={key}>{renderSpans(block.children, block.markDefs)}</p>);
  });

  flushList();
  return rendered;
};

function CaseReveal({
  rise,
  className,
  children,
}: {
  rise?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useOnceVisible<HTMLDivElement>();
  const reveal = rise ? 'case-reveal' : 'case-reveal case-reveal--fade';
  return (
    <div ref={ref} className={className ? `${reveal} ${className}` : reveal}>
      {children}
    </div>
  );
}

function CaseImageFrame({
  image,
  variant,
  priority,
}: {
  image: CaseImage;
  variant: 'hero' | 'wide' | 'portrait';
  priority?: boolean;
}) {
  return (
    <figure className="case-figure">
      <div className={`case-media case-media--${variant}`}>
        <ZoomImage
          src={image.url}
          alt={image.alt}
          caption={image.caption}
          width={image.width || 1600}
          height={image.height || 900}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          {...(priority ? { fetchpriority: 'high' } : {})}
        />
      </div>
      {image.caption ? <figcaption className="case-caption">{image.caption}</figcaption> : null}
    </figure>
  );
}

function CaseNav({
  onNavigate,
}: {
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, hash: string) => void;
}) {
  const links = [
    { hash: 'work', label: 'Work' },
    { hash: 'resume', label: 'Resume' },
    { hash: 'contact', label: 'Contact' },
  ];

  return (
    <header className="office-nav">
      <a className="office-wordmark" href="/#top" onClick={(event) => onNavigate(event, 'top')}>
        Septian Widaryanto
      </a>
      <nav className="office-nav-links" aria-label="Primary">
        {links.map((link) => (
          <a key={link.hash} href={`/#${link.hash}`} onClick={(event) => onNavigate(event, link.hash)}>
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default function CmsPostPage({ slug, onBack }: CmsPostPageProps) {
  const [post, setPost] = useState<CmsPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const shouldFallbackToStaticPromo = failed && slug === promoSlug;

  useEffect(() => {
    if (post?.title) {
      document.title = `${post.title} - Septian Widaryanto`;
      return;
    }
    document.title = defaultDocumentTitle;
  }, [post?.title]);

  useEffect(() => () => { document.title = defaultDocumentTitle; }, []);

  useEffect(() => {
    const targetSlug = slug === promoSlug ? catalogSlug : slug;
    const query = `*[_type == "post" && slug.current == $slug && !(_id in path("drafts.**"))][0]{
      _id,
      title,
      subtitle,
      category,
      mainImage,
      body
    }`;

    let cancelled = false;

    sanityFetch<CmsPost | null>(query, { slug: targetSlug })
      .then((result) => {
        if (cancelled) return;
        if (!result) { setFailed(true); return; }
        setPost(result);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const blocks = useMemo(() => {
    const body = post?.body || [];
    const cover = post?.mainImage;
    if (!cover?.asset?._ref) return body;
    const duplicate = body.some((block) => isImageBlock(block) && block.asset?._ref === cover.asset?._ref);
    if (duplicate) return body;
    const coverBlock: PortableTextBlock = {
      _type: 'image',
      _key: 'main-image',
      asset: cover.asset,
      alt: cover.alt,
      caption: cover.caption,
      width: cover.width,
      height: cover.height,
    };
    return [coverBlock, ...body];
  }, [post]);

  const { lede, skipKey } = useMemo(() => takeLede(blocks), [blocks]);
  const segments = useMemo(
    () => (post ? buildSegments(blocks, post.title, skipKey) : []),
    [blocks, post, skipKey],
  );

  const goHome = (event: MouseEvent<HTMLAnchorElement>, hash: string) => {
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
    const url = new URL(window.location.href);
    url.hash = hash;
    window.history.replaceState({}, '', url);
    onBack();
  };

  if (shouldFallbackToStaticPromo) return <PromoVisibility onBack={onBack} />;

  if (loading) {
    return (
      <div className="office-home case-page">
        <PageLoading className="page-loading--article" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="office-home case-page">
        <CaseNav onNavigate={goHome} />
        <main id="main-content" className="case-about">
          <p className="case-lede">Post not found or not published in Sanity Studio yet.</p>
        </main>
        <p className="case-back">
          <a className="case-back-link" href="/" onClick={(event) => goHome(event, '')}>
            ← Home
          </a>
        </p>
      </div>
    );
  }

  const identity = caseIdentity(slug, post);
  let imageFrames = 0;

  return (
    <div className="office-home case-page">
      <CaseNav onNavigate={goHome} />
      <main id="main-content">
        <CaseReveal rise className="case-about">
          <p className="case-meta">{identity.meta}</p>
          <h1 className="case-tagline">{identity.tagline}</h1>
          {lede ? <p className="case-lede">{lede}</p> : null}
          {identity.credits ? <p className="case-credits">{identity.credits}</p> : null}
        </CaseReveal>

        {segments.map((segment) => {
          const isFrame = segment.kind !== 'prose';
          const rise = isFrame && imageFrames < 2;
          if (isFrame) imageFrames += 1;
          return (
            <CaseReveal key={segment.key} rise={rise} className="case-block">
              {segment.kind === 'prose' ? <div className="case-prose">{renderProse(segment.prose || [])}</div> : null}
              {segment.kind === 'hero' && segment.images?.[0] ? (
                <CaseImageFrame image={segment.images[0]} variant="hero" priority />
              ) : null}
              {segment.kind === 'wide' && segment.images?.[0] ? (
                <CaseImageFrame image={segment.images[0]} variant="wide" />
              ) : null}
              {segment.kind === 'single' && segment.images?.[0] ? (
                <div className="case-single">
                  <CaseImageFrame image={segment.images[0]} variant="portrait" />
                </div>
              ) : null}
              {segment.kind === 'pair' ? (
                <div className="case-pair">
                  {segment.images?.map((image) => (
                    <CaseImageFrame key={image.key} image={image} variant="portrait" />
                  ))}
                </div>
              ) : null}
            </CaseReveal>
          );
        })}

        <p className="case-back">
          <a className="case-back-link" href="/" onClick={(event) => goHome(event, '')}>
            ← Home
          </a>
        </p>
      </main>
    </div>
  );
}
