import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hasSanityConfig, sanityClient, urlFor } from '../lib/sanity';
import PromoVisibility from './PromoVisibility';
import BackArrowIcon from './BackArrowIcon';
import './ProjectPage.css';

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
  displayMode?: 'default' | 'natural' | 'custom';
  customWidth?: number;
  customHeight?: number;
  markDefs?: PortableTextMarkDef[];
}

const isImageBlock = (block: PortableTextBlock) =>
  (block._type === 'image' || block._type === 'imageBlock') && Boolean(block.asset?._ref);

const getImageDisplayMode = (block: PortableTextBlock) => {
  if (block.displayMode === 'natural' || block.displayMode === 'custom') return block.displayMode;
  return 'default';
};

interface CmsPost {
  _id: string;
  title: string;
  subtitle?: string;
  publishedAt?: string;
  body?: PortableTextBlock[];
}

const promoSlug = 'optimizing-promo-visibility-for-melaka-catalog';
const defaultDocumentTitle = 'Septian Widaryanto - Senior Product Designer';

const formatDate = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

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

const renderSpans = (spans: PortableTextSpan[] = [], markDefs: PortableTextMarkDef[] = []) =>
  spans.map((span, idx) => {
    const key = span._key || `${idx}-${span.text}`;
    const marks = span.marks || [];
    const markDefsMap = new Map(markDefs.map((def) => [def._key, def]));

    const rendered = marks.reduce<JSX.Element>((acc, mark, markIndex) => {
      const markKey = `${key}-${mark}-${markIndex}`;
      if (mark === 'strong') return <strong key={markKey}>{acc}</strong>;
      if (mark === 'em') return <em key={markKey}>{acc}</em>;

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
    }, <>{span.text}</>);

    return <span key={key}>{rendered}</span>;
  });

const renderBlocks = (
  blocks: PortableTextBlock[],
  imageBlocks: PortableTextBlock[],
  postTitle: string,
  onImageClick: (index: number) => void,
): JSX.Element[] => {
  let listBuffer: PortableTextBlock[] = [];
  let listType: 'bullet' | 'number' | null = null;
  const rendered: JSX.Element[] = [];

  const flushList = () => {
    if (!listBuffer.length || !listType) return;
    const ListTag = listType === 'number' ? 'ol' : 'ul';
    rendered.push(
      <ListTag key={`list-${rendered.length}`}>
        {listBuffer.map((item, idx) => (
          <li key={item._key || idx}>{renderSpans(item.children, item.markDefs)}</li>
        ))}
      </ListTag>
    );
    listBuffer = [];
    listType = null;
  };

  blocks.forEach((block, index) => {
    if (isImageBlock(block)) {
      flushList();
      const key = block._key || `image-${index}`;
      const imageIndex = imageBlocks.findIndex((img) => img._key === block._key);
      const displayMode = getImageDisplayMode(block);
      const imageBuilder = urlFor(block);
      let imageUrl: string | undefined;
      let imageStyle: CSSProperties | undefined;

      if (displayMode === 'default') {
        imageUrl = imageBuilder?.width(1400).fit('max').auto('format').url();
      } else if (displayMode === 'natural') {
        imageUrl = imageBuilder?.auto('format').url();
      } else {
        const customWidth = Number.isFinite(block.customWidth) ? Math.max(1, Math.round(block.customWidth!)) : undefined;
        const customHeight = Number.isFinite(block.customHeight) ? Math.max(1, Math.round(block.customHeight!)) : undefined;
        let customImageBuilder = imageBuilder;
        if (customImageBuilder && customWidth) customImageBuilder = customImageBuilder.width(customWidth);
        if (customImageBuilder && customHeight) customImageBuilder = customImageBuilder.height(customHeight);
        imageUrl = customImageBuilder?.fit('max').auto('format').url();
        if (customWidth || customHeight) {
          imageStyle = {
            width: customWidth ? `${customWidth}px` : undefined,
            height: customHeight ? `${customHeight}px` : undefined,
          };
        }
      }

      if (imageUrl) {
        const imageAlt = block.alt || postTitle;
        rendered.push(
          <figure key={key} className={`cms-post-image-wrap cms-post-image-wrap--${displayMode}`}>
            <img
              className={`cms-post-image cms-post-image--${displayMode}`}
              src={imageUrl}
              alt={imageAlt}
              style={imageStyle}
              loading="lazy"
              role="button"
              tabIndex={0}
              aria-label={`View enlarged image: ${imageAlt}`}
              onClick={() => onImageClick(imageIndex >= 0 ? imageIndex : 0)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onImageClick(imageIndex >= 0 ? imageIndex : 0);
                }
              }}
            />
            {block.caption && <figcaption className="cms-post-image-caption">{block.caption}</figcaption>}
          </figure>
        );
      }
      return;
    }

    if (block._type !== 'block') return;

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
    const content = renderSpans(block.children, block.markDefs);
    const plainText = (block.children || []).map((child) => child.text || '').join('').trim();

    if (!plainText) {
      rendered.push(<div key={key} className="cms-post-spacer" aria-hidden="true" />);
      return;
    }

    if (block.style === 'h2' || block.style === 'h3' || block.style === 'h4' || block.style === 'h5' || block.style === 'h6') {
      const HeadingTag = block.style as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      rendered.push(<HeadingTag key={key} className="cms-post-heading">{content}</HeadingTag>);
      return;
    }

    rendered.push(<p key={key}>{content}</p>);
  });

  flushList();
  return rendered;
};

const useLightbox = (imageBlocks: PortableTextBlock[]) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const goToNextImage = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || !imageBlocks.length) return prev;
      return (prev + 1) % imageBlocks.length;
    });
  }, [imageBlocks.length]);
  const goToPrevImage = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || !imageBlocks.length) return prev;
      return (prev - 1 + imageBlocks.length) % imageBlocks.length;
    });
  }, [imageBlocks.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowRight') goToNextImage();
      if (event.key === 'ArrowLeft') goToPrevImage();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closeLightbox, goToNextImage, goToPrevImage, lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    if (!imageBlocks.length) { setLightboxIndex(null); return; }
    if (lightboxIndex > imageBlocks.length - 1) setLightboxIndex(imageBlocks.length - 1);
  }, [imageBlocks.length, lightboxIndex]);

  return { lightboxIndex, setLightboxIndex, closeLightbox, goToNextImage, goToPrevImage };
};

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
    if (!sanityClient || !hasSanityConfig) {
      setFailed(true);
      setLoading(false);
      return;
    }

    const query = `*[_type == "post" && slug.current == $slug][0]{
      _id,
      title,
      subtitle,
      publishedAt,
      body
    }`;

    sanityClient
      .fetch<CmsPost | null>(query, { slug })
      .then((result) => {
        if (!result) { setFailed(true); return; }
        setPost(result);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const blocks = useMemo(() => post?.body || [], [post]);
  const imageBlocks = useMemo(() => blocks.filter(isImageBlock), [blocks]);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lightboxTriggerRef = useRef<HTMLElement | null>(null);

  const { lightboxIndex, setLightboxIndex, closeLightbox, goToNextImage, goToPrevImage } = useLightbox(imageBlocks);

  const openLightbox = useCallback((index: number) => {
    lightboxTriggerRef.current = document.activeElement as HTMLElement;
    setLightboxIndex(index);
  }, [setLightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) {
      lightboxTriggerRef.current?.focus();
      lightboxTriggerRef.current = null;
      return;
    }

    closeButtonRef.current?.focus();

    const dialog = lightboxRef.current;
    if (!dialog) return;

    const getFocusableElements = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>(
        'button, [href], [tabindex]:not([tabindex="-1"])',
      )).filter((el) => !el.hasAttribute('disabled'));

    const onTabKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusables = getFocusableElements();
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onTabKeyDown);
    return () => document.removeEventListener('keydown', onTabKeyDown);
  }, [lightboxIndex]);

  if (shouldFallbackToStaticPromo) return <PromoVisibility onBack={onBack} />;

  if (loading) {
    return (
      <article className="project-page">
        <div className="project-page-inset">
          <div className="project-surface project-surface--loading" role="status" aria-live="polite" aria-label="Loading content">
            <div className="page-loading page-loading--surface">
              <div className="page-loading-dot-matrix" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
              <p className="page-loading-text page-loading-text--on-surface">Loading the content</p>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (!post) {
    return (
      <article className="project-page">
        <div className="project-page-inset">
          <button className="project-back" onClick={onBack}>
            <BackArrowIcon />
            Back to Home
          </button>
          <div className="project-surface">
            <p className="project-surface-message">Post not found or not published in Sanity Studio yet.</p>
          </div>
        </div>
      </article>
    );
  }

  const rendered = renderBlocks(blocks, imageBlocks, post.title, openLightbox);
  const activeImageBlock = lightboxIndex !== null ? imageBlocks[lightboxIndex] : null;
  const activeImageUrl = activeImageBlock ? urlFor(activeImageBlock)?.width(2200).fit('max').auto('format').url() : null;

  return (
    <article className="project-page">
      <div className="project-page-inset">
        <button className="project-back" onClick={onBack}>
          <BackArrowIcon />
          Back to Home
        </button>
      </div>

      <header className="project-header">
        <div className="project-page-inset">
          <h1 className="project-title">{post.title}</h1>
          <span className="project-date">{formatDate(post.publishedAt)}</span>
        </div>
      </header>

      <div className="project-page-inset">
        <div className="project-surface">
          <div className="project-content">
            {post.subtitle && (
              <section className="project-section">
                <p>{post.subtitle}</p>
              </section>
            )}
            <section className="project-section cms-post-body">{rendered}</section>
          </div>
        </div>
      </div>

      {activeImageBlock && activeImageUrl && (
        <div
          ref={lightboxRef}
          className="cms-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          onClick={closeLightbox}
        >
          <button
            ref={closeButtonRef}
            className="cms-lightbox-icon cms-lightbox-close"
            aria-label="Close image viewer"
            onClick={closeLightbox}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          {imageBlocks.length > 1 && (
            <>
              <button
                className="cms-lightbox-icon cms-lightbox-nav cms-lightbox-nav-left"
                aria-label="Previous image"
                onClick={(event) => { event.stopPropagation(); goToPrevImage(); }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
              </button>
              <button
                className="cms-lightbox-icon cms-lightbox-nav cms-lightbox-nav-right"
                aria-label="Next image"
                onClick={(event) => { event.stopPropagation(); goToNextImage(); }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
            </>
          )}

          <div className="cms-lightbox-counter" aria-live="polite" aria-atomic="true">
            Image {lightboxIndex! + 1} of {imageBlocks.length}
          </div>

          <div className="cms-lightbox-content" onClick={(event) => event.stopPropagation()}>
            <div className="cms-lightbox-figure">
              <img
                className="cms-lightbox-image"
                src={activeImageUrl}
                alt={activeImageBlock.alt || post.title}
              />
              {activeImageBlock.caption && (
                <p className="cms-lightbox-caption">{activeImageBlock.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
