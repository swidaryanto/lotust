import { useEffect, useMemo, useState } from 'react';
import { hasSanityConfig, sanityClient, urlFor } from '../lib/sanity';
import PromoVisibility from './PromoVisibility';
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
}

interface CmsPost {
  _id: string;
  title: string;
  subtitle?: string;
  publishedAt?: string;
  body?: PortableTextBlock[];
}

const promoSlug = 'optimizing-promo-visibility-for-melaka-catalog';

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

const renderSpans = (spans: PortableTextSpan[] = []) =>
  spans.map((span, idx) => {
    const isStrong = span.marks?.includes('strong');
    const key = span._key || `${idx}-${span.text}`;
    return isStrong ? <strong key={key}>{span.text}</strong> : <span key={key}>{span.text}</span>;
  });

export default function CmsPostPage({ slug, onBack }: CmsPostPageProps) {
  const [post, setPost] = useState<CmsPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const shouldFallbackToStaticPromo = failed && slug === promoSlug;

  useEffect(() => {
    if (!sanityClient || !hasSanityConfig) {
      setFailed(true);
      setLoading(false);
      return;
    }

    const query = `*[_type == "post" && slug.current == $slug && (!defined(status) || status == "published")][0]{
      _id,
      title,
      subtitle,
      publishedAt,
      body
    }`;

    sanityClient
      .fetch<CmsPost | null>(query, { slug })
      .then((result) => {
        if (!result) {
          setFailed(true);
          return;
        }
        setPost(result);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const blocks = useMemo(() => post?.body || [], [post]);

  if (shouldFallbackToStaticPromo) {
    return <PromoVisibility onBack={onBack} />;
  }

  if (loading) {
    return <article className="project-page"><p>Loading case study...</p></article>;
  }

  if (!post) {
    return (
      <article className="project-page">
        <button className="project-back" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5"></path>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back to Projects
        </button>
        <p>Post not found or not published in Sanity Studio yet.</p>
      </article>
    );
  }

  let listBuffer: PortableTextBlock[] = [];
  let listType: 'bullet' | 'number' | null = null;

  const rendered: JSX.Element[] = [];
  const flushList = () => {
    if (!listBuffer.length || !listType) return;
    const ListTag = listType === 'number' ? 'ol' : 'ul';
    rendered.push(
      <ListTag key={`list-${rendered.length}`}>
        {listBuffer.map((item, idx) => (
          <li key={item._key || idx}>{renderSpans(item.children)}</li>
        ))}
      </ListTag>
    );
    listBuffer = [];
    listType = null;
  };

  blocks.forEach((block, index) => {
    if (block._type === 'image') {
      flushList();
      const key = block._key || `image-${index}`;
      const imageBuilder = urlFor(block);
      const imageUrl = imageBuilder?.width(1400).fit('max').auto('format').url();

      if (imageUrl) {
        rendered.push(
          <figure key={key} className="cms-post-image-wrap">
            <img
              className="cms-post-image"
              src={imageUrl}
              alt={block.alt || post.title}
              loading="lazy"
            />
            {block.caption && <figcaption className="cms-post-image-caption">{block.caption}</figcaption>}
          </figure>
        );
      }
      return;
    }

    if (block._type !== 'block') return;

    if (block.listItem) {
      if (!listType) {
        listType = block.listItem;
      }
      if (listType !== block.listItem) {
        flushList();
        listType = block.listItem;
      }
      listBuffer.push(block);
      return;
    }

    flushList();

    const key = block._key || `block-${index}`;
    const content = renderSpans(block.children);
    const plainText = (block.children || [])
      .map((child) => child.text || '')
      .join('')
      .trim();

    if (!plainText) {
      rendered.push(<div key={key} className="cms-post-spacer" aria-hidden="true" />);
      return;
    }

    if (
      block.style === 'h2' ||
      block.style === 'h3' ||
      block.style === 'h4' ||
      block.style === 'h5' ||
      block.style === 'h6'
    ) {
      rendered.push(
        <h3 key={key} className="cms-post-heading">
          {content}
        </h3>
      );
      return;
    }

    rendered.push(<p key={key}>{content}</p>);
  });

  flushList();

  return (
    <article className="project-page">
      <button className="project-back" onClick={onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5"></path>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        Back to Projects
      </button>

      <header className="project-header">
        <h1 className="project-title">{post.title}</h1>
        <span className="project-date">{formatDate(post.publishedAt)}</span>
      </header>

      <div className="project-content">
        {post.subtitle && (
          <section className="project-section">
            <p>{post.subtitle}</p>
          </section>
        )}
        <section className="project-section cms-post-body">{rendered}</section>
      </div>
    </article>
  );
}
