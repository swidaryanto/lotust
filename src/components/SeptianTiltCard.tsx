import { useEffect, useRef } from 'react';
import './SeptianTiltCard.css';

const BASE_RX = 7;
const BASE_RY = -9;
const BASE_RZ = -3;

const TIDE_COUNT = 20;
const TIDE_NEON_INDEX = 10;

const TIDE_KEYS: Array<[number, number]> = [
  [0, 520],
  [0.2, 455],
  [0.4, 390],
  [0.58, 445],
  [0.76, 250],
  [1, 165],
];

function tideCenter(t: number) {
  let index = 0;
  while (index < TIDE_KEYS.length - 2 && t > TIDE_KEYS[index + 1][0]) index += 1;
  const [startT, startY] = TIDE_KEYS[index];
  const [endT, endY] = TIDE_KEYS[index + 1];
  const u = (t - startT) / (endT - startT);
  const smooth = u * u * (3 - 2 * u);
  return startY + (endY - startY) * smooth;
}

function tidePath(index: number) {
  const steps = 72;
  let path = '';
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const x = 280 + t * 640;
    const spread = (index - (TIDE_COUNT - 1) / 2) * (1.6 + Math.pow(t, 1.15) * 7.4);
    const y = tideCenter(t) + spread;
    path += `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return path;
}

const TIDE_PATHS = Array.from({ length: TIDE_COUNT }, (_, index) => tidePath(index));

export default function SeptianTiltCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const pointRef = useRef({ x: 0.5, y: 0.5 });
  const grabRef = useRef<{
    pointerId: number;
    x: number;
    originX: number;
    originY: number;
    pose: { rx: string; ry: string; rz: string; mx: string; my: string };
  } | null>(null);
  const holdPoseRef = useRef(false);

  useEffect(() => {
    const art = artRef.current;
    if (!art) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const neons = [...art.querySelectorAll<SVGPathElement>('.septian-card-neon')];
    const travelMs = 28000;
    const motions = neons.map((neon) => {
      const length = neon.getTotalLength();
      const bead = length * 0.012;
      const period = length + bead;
      neon.style.strokeDasharray = `${bead} ${length}`;
      return neon.animate(
        [{ strokeDashoffset: '0px' }, { strokeDashoffset: `${-period}px` }],
        {
          duration: travelMs,
          iterations: Infinity,
          easing: 'linear',
          delay: -Math.random() * travelMs,
        },
      );
    });
    return () => {
      motions.forEach((motion) => motion.cancel());
    };
  }, []);

  const applyTilt = () => {
    frameRef.current = null;
    const card = cardRef.current;
    if (!card) return;
    const { x, y } = pointRef.current;
    card.style.setProperty('--rx', `${BASE_RX - (y - 0.5) * 12}deg`);
    card.style.setProperty('--ry', `${BASE_RY + (x - 0.5) * 16}deg`);
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
  };

  const readPose = (card: HTMLDivElement) => {
    const styles = getComputedStyle(card);
    const value = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
    return {
      rx: value('--rx', `${BASE_RX}deg`),
      ry: value('--ry', `${BASE_RY}deg`),
      rz: value('--rz', `${BASE_RZ}deg`),
      mx: value('--mx', '50%'),
      my: value('--my', '50%'),
    };
  };

  const writePose = (card: HTMLDivElement, pose: { rx: string; ry: string; rz: string; mx: string; my: string }) => {
    card.style.setProperty('--rx', pose.rx);
    card.style.setProperty('--ry', pose.ry);
    card.style.setProperty('--rz', pose.rz);
    card.style.setProperty('--mx', pose.mx);
    card.style.setProperty('--my', pose.my);
  };

  const resetTilt = () => {
    const card = cardRef.current;
    if (!card) return;
    holdPoseRef.current = false;
    card.classList.remove('is-tilting', 'is-grabbing');
    card.style.setProperty('--rx', `${BASE_RX}deg`);
    card.style.setProperty('--ry', `${BASE_RY}deg`);
    card.style.setProperty('--rz', `${BASE_RZ}deg`);
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '50%');
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    event.preventDefault();
    card.setPointerCapture(event.pointerId);
    grabRef.current = {
      pointerId: event.pointerId,
      x: (event.clientX - rect.left) / rect.width,
      originX: event.clientX,
      originY: event.clientY,
      pose: readPose(card),
    };
    card.classList.add('is-grabbing');
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = cardRef.current;
    if (!card) return;
    const grab = grabRef.current;
    if (grab && grab.pointerId === event.pointerId) {
      const dragY = event.clientY - grab.originY;
      const side = Math.max(0, (grab.x - 0.5) * 2);
      const dip = Math.max(-6, Math.min(6, side * dragY * 0.04));
      card.style.setProperty('--rz', `calc(${grab.pose.rz} + ${dip}deg)`);
      card.style.setProperty('--rx', grab.pose.rx);
      card.style.setProperty('--ry', grab.pose.ry);
      return;
    }
    if (holdPoseRef.current) return;
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointRef.current = {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
    card.classList.add('is-tilting');
    if (frameRef.current === null) {
      frameRef.current = window.requestAnimationFrame(applyTilt);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const grab = grabRef.current;
    if (!grab || grab.pointerId !== event.pointerId) return;
    const card = cardRef.current;
    grabRef.current = null;
    holdPoseRef.current = true;
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    if (!card) return;
    card.classList.remove('is-grabbing', 'is-tilting');
    window.requestAnimationFrame(() => {
      writePose(card, grab.pose);
    });
  };

  const handlePointerLeave = () => {
    if (grabRef.current) return;
    const card = cardRef.current;
    if (!card) return;
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    resetTilt();
  };

  return (
    <div className="septian-card-wrap" aria-label="Septian">
      <div
        ref={cardRef}
        className="septian-card"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      >
        <div className="septian-card-art" aria-hidden="true" ref={artRef}>
          <svg viewBox="0 0 875 500" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="septian-tide-fade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0.34" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.56" stopColor="#fff" stopOpacity="1" />
              </linearGradient>
              <mask id="septian-tide-mask">
                <rect width="875" height="500" fill="url(#septian-tide-fade)" />
              </mask>
            </defs>
            <g mask="url(#septian-tide-mask)" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {TIDE_PATHS.map((path, index) => {
                const dist = Math.abs(index - TIDE_NEON_INDEX) / TIDE_NEON_INDEX;
                return (
                  <path
                    key={index}
                    d={path}
                    stroke="#fff"
                    strokeWidth={1.35}
                    opacity={0.3 - dist * 0.1}
                  />
                );
              })}
              {TIDE_PATHS.map((path, index) => (
                <path
                  key={`neon-${index}`}
                  className="septian-card-neon"
                  d={path}
                  stroke="#fff"
                  strokeWidth={0.3}
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray="0 1000"
                  opacity={1}
                />
              ))}
            </g>
          </svg>
        </div>
        <div className="septian-card-copy">
          <p className="septian-card-name">Septian</p>
          <p className="septian-card-role">Senior Product Designer @ Hypefast</p>
        </div>
      </div>
    </div>
  );
}
