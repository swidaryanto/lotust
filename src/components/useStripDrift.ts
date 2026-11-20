import { useEffect, useState, type RefObject } from 'react';

// Slow sideways drift for project strips, after officecommun.com.
// Only runs when a strip is wider than the screen; the tiles are then drawn
// twice so the loop never shows a gap.
const SPEED = 18; // px per second
const EASE_MS = 400; // time to glide to a stop or back up to speed
const RESUME_MS = 2000; // wait after a swipe or wheel before drifting again

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useStripDrift(
  stripRef: RefObject<HTMLElement>,
  trackRef: RefObject<HTMLElement>,
  enabled = true,
) {
  const [loop, setLoop] = useState(false);

  // Decide whether this strip overflows and should loop.
  useEffect(() => {
    const strip = stripRef.current;
    const track = trackRef.current;
    if (!enabled || !strip || !track || prefersReducedMotion()) {
      setLoop(false);
      return;
    }

    const measure = () => {
      const style = getComputedStyle(strip);
      const visible = strip.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const isLooping = strip.hasAttribute('data-drift');
      const oneSet = isLooping ? (track.scrollWidth - gap) / 2 : track.scrollWidth;
      setLoop(oneSet > visible + 1);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [enabled, stripRef, trackRef]);

  // The drift itself.
  useEffect(() => {
    const strip = stripRef.current;
    const track = trackRef.current;
    if (!loop || !strip || !track) return;

    let pos = 0;
    let speed = 0;
    let last = performance.now();
    let frame = 0;
    let hovered = false;
    let focused = false;
    let onScreen = false;
    let resumeAt = 0;
    let period = 0;

    const measurePeriod = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      period = (track.scrollWidth + gap) / 2;
    };
    measurePeriod();
    const resize = new ResizeObserver(measurePeriod);
    resize.observe(track);

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const moving = onScreen && !hovered && !focused && now >= resumeAt;
      const target = moving ? SPEED : 0;
      speed += (target - speed) * Math.min(1, dt / EASE_MS);
      pos += (speed * dt) / 1000;
      if (period > 0) pos = ((pos % period) + period) % period;
      track.style.transform = `translate3d(${-pos}px, 0, 0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    visibility.observe(strip);

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = () => {
      focused = false;
    };

    // Trackpad: a sideways swipe moves the strip by hand.
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      pos += event.deltaX;
      speed = 0;
      resumeAt = performance.now() + RESUME_MS;
    };

    // Touch: drag the strip sideways; a drag never counts as a tap on a tile.
    let dragX: number | null = null;
    let dragged = false;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return;
      dragX = event.clientX;
      dragged = false;
    };
    const onMove = (event: PointerEvent) => {
      if (dragX === null) return;
      const dx = event.clientX - dragX;
      if (Math.abs(dx) > 4) dragged = true;
      pos -= dx;
      dragX = event.clientX;
      speed = 0;
      resumeAt = performance.now() + RESUME_MS;
    };
    const onUp = () => {
      dragX = null;
    };
    const onClick = (event: MouseEvent) => {
      if (!dragged) return;
      event.preventDefault();
      event.stopPropagation();
      dragged = false;
    };

    strip.addEventListener('pointerenter', onEnter);
    strip.addEventListener('pointerleave', onLeave);
    strip.addEventListener('focusin', onFocusIn);
    strip.addEventListener('focusout', onFocusOut);
    strip.addEventListener('wheel', onWheel, { passive: false });
    strip.addEventListener('pointerdown', onDown);
    strip.addEventListener('pointermove', onMove);
    strip.addEventListener('pointerup', onUp);
    strip.addEventListener('pointercancel', onUp);
    strip.addEventListener('click', onClick, true);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      strip.removeEventListener('pointerenter', onEnter);
      strip.removeEventListener('pointerleave', onLeave);
      strip.removeEventListener('focusin', onFocusIn);
      strip.removeEventListener('focusout', onFocusOut);
      strip.removeEventListener('wheel', onWheel);
      strip.removeEventListener('pointerdown', onDown);
      strip.removeEventListener('pointermove', onMove);
      strip.removeEventListener('pointerup', onUp);
      strip.removeEventListener('pointercancel', onUp);
      strip.removeEventListener('click', onClick, true);
      track.style.transform = '';
    };
  }, [loop, stripRef, trackRef]);

  return loop;
}
