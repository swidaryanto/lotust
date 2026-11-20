import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import { createPortal } from 'react-dom';
import './ZoomImage.css';

// The image grows out of its own spot on the page into the centre of the
// screen, then shrinks back to the same spot (the "FLIP" technique).
// Same curve as the resume drawer, so motion feels consistent across the site.
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const OPEN_MS = 420;
const CLOSE_MS = 320;

type Phase = 'closed' | 'opening' | 'open' | 'closing';

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Biggest size that fits the screen with a margin, never larger than the file itself.
function fitToViewport(naturalWidth: number, naturalHeight: number, captionSpace: number): Rect {
  const margin = window.innerWidth < 640 ? 16 : 40;
  const maxWidth = window.innerWidth - margin * 2;
  const maxHeight = window.innerHeight - margin * 2 - captionSpace;
  const scale = Math.min(maxWidth / naturalWidth, maxHeight / naturalHeight, 1);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return {
    left: (window.innerWidth - width) / 2,
    top: (window.innerHeight - captionSpace - height) / 2,
    width,
    height,
  };
}

// Transform that makes the centred image sit exactly on top of the original.
function transformFrom(from: DOMRect, to: Rect) {
  const scale = from.width / to.width;
  return `translate3d(${from.left - to.left}px, ${from.top - to.top}px, 0) scale(${scale})`;
}

interface ZoomImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  caption?: string;
}

export default function ZoomImage({ src, alt, caption, ...imgProps }: ZoomImageProps) {
  const sourceRef = useRef<HTMLImageElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const zoomRef = useRef<HTMLImageElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('closed');
  const [target, setTarget] = useState<Rect | null>(null);

  const open = () => {
    const img = sourceRef.current;
    if (!img || phase !== 'closed') return;
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;
    setTarget(fitToViewport(naturalWidth, naturalHeight, caption ? 48 : 0));
    setPhase('opening');
  };

  const close = useCallback(() => {
    if (phase !== 'open' && phase !== 'opening') return;
    setPhase('closing');
  }, [phase]);

  // Opening: start on top of the original, then animate to the centre.
  useLayoutEffect(() => {
    if (phase !== 'opening' || !target) return;
    const source = sourceRef.current;
    const zoom = zoomRef.current;
    const overlay = overlayRef.current;
    if (!source || !zoom || !overlay) return;

    const reduced = prefersReducedMotion();
    zoom.style.transition = 'none';
    zoom.style.transform = reduced ? 'none' : transformFrom(source.getBoundingClientRect(), target);
    overlay.style.opacity = '0';
    source.style.visibility = 'hidden';
    void zoom.offsetWidth; // apply the starting position before animating

    const ms = reduced ? 150 : OPEN_MS;
    zoom.style.transition = `transform ${ms}ms ${EASE}`;
    zoom.style.transform = 'none';
    overlay.style.transition = `opacity ${ms}ms ${EASE}`;
    overlay.style.opacity = '1';
    overlay.focus({ preventScroll: true });

    const done = window.setTimeout(() => setPhase('open'), ms);
    return () => window.clearTimeout(done);
  }, [phase, target]);

  // Closing: shrink back onto the original, then reveal it again.
  useLayoutEffect(() => {
    if (phase !== 'closing' || !target) return;
    const source = sourceRef.current;
    const zoom = zoomRef.current;
    const overlay = overlayRef.current;
    if (!source || !zoom || !overlay) return;

    const reduced = prefersReducedMotion();
    const ms = reduced ? 120 : CLOSE_MS;
    zoom.style.transition = `transform ${ms}ms ${EASE}`;
    zoom.style.transform = reduced ? 'none' : transformFrom(source.getBoundingClientRect(), target);
    overlay.style.transition = `opacity ${ms}ms ${EASE}`;
    overlay.style.opacity = '0';

    const done = window.setTimeout(() => {
      source.style.visibility = '';
      setPhase('closed');
      setTarget(null);
      triggerRef.current?.focus({ preventScroll: true });
    }, ms);
    return () => window.clearTimeout(done);
  }, [phase, target]);

  // While zoomed: Esc, scrolling or resizing closes it, and the page stays still.
  useEffect(() => {
    if (phase === 'closed') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const onWheel = () => close();
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('resize', close);
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', close);
      root.style.overflow = previousOverflow;
    };
  }, [phase, close]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="zoom-trigger"
        onClick={open}
        aria-label={`Zoom image: ${alt}`}
      >
        <img ref={sourceRef} src={src} alt={alt} {...imgProps} />
      </button>

      {phase !== 'closed' && target
        ? createPortal(
            <div
              ref={overlayRef}
              className="zoom-overlay"
              role="dialog"
              aria-modal="true"
              aria-label={alt}
              tabIndex={-1}
              onClick={close}
            >
              <img
                ref={zoomRef}
                className="zoom-image"
                src={src}
                alt=""
                style={{ left: target.left, top: target.top, width: target.width, height: target.height }}
              />
              {caption ? (
                <p className="zoom-caption" data-visible={phase === 'open' || undefined}>
                  {caption}
                </p>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
