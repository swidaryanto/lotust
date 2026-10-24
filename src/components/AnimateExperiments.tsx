import { type CSSProperties, useState } from 'react';
import BackArrowIcon from './BackArrowIcon';
import './HomeShowcase.css';
import './ProjectPage.css';

interface AnimateExperimentsProps {
  onBack: () => void;
  backLabel?: string;
}

const FINE_HOVER = '(hover: hover) and (pointer: fine)';

function useTapPlay() {
  const [on, setOn] = useState(false);

  const toggle = () => {
    if (window.matchMedia(FINE_HOVER).matches) return;
    setOn((value) => !value);
  };

  return { on, toggle };
}

function DemoHint({ hover, tap }: { hover: string; tap: string }) {
  return (
    <p className="simple-transform-hint">
      <span className="hint-fine">{hover}</span>
      <span className="hint-touch">{tap}</span>
    </p>
  );
}

const ArrowDownIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M18.25 14L12 20.25L5.75 14M12 19.5V3.75"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function SimpleTransformDemo() {
  const { on, toggle } = useTapPlay();

  return (
    <div className="showcase-item-surface showcase-item-surface--demo">
      <button
        type="button"
        className={on ? 'simple-transform-box is-on' : 'simple-transform-box'}
        aria-pressed={on}
        aria-label="Lift the box"
        onClick={toggle}
      />
      <DemoHint
        hover="Hover the box. It slides up, then eases back."
        tap="Tap the box. It slides up."
      />
    </div>
  );
}

function CardHoverDemo() {
  const { on, toggle } = useTapPlay();

  return (
    <div className="showcase-item-surface showcase-item-surface--demo">
      <button
        type="button"
        className={on ? 'hover-card is-on' : 'hover-card'}
        aria-pressed={on}
        aria-label="Reveal the card name"
        onClick={toggle}
      >
        <span className="hover-card-visual" />
        <span className="hover-card-description">
          <span className="hover-card-title">Project name</span>
          <span className="hover-card-subtitle">Project description</span>
        </span>
      </button>
      <DemoHint
        hover="Hover the card. The name slides up from the bottom."
        tap="Tap the card. The name slides up."
      />
    </div>
  );
}

function DownloadArrowDemo() {
  const { on, toggle } = useTapPlay();

  return (
    <div className="showcase-item-surface showcase-item-surface--demo">
      <button
        type="button"
        className={on ? 'download-button is-on' : 'download-button'}
        aria-pressed={on}
        aria-label="Play download arrow"
        onClick={toggle}
      >
        <span className="download-arrows">
          <ArrowDownIcon />
          <ArrowDownIcon />
        </span>
      </button>
      <DemoHint
        hover="Hover the button. One arrow leaves down, the next comes in from the top."
        tap="Tap the button. Arrows swap."
      />
    </div>
  );
}

function ToastDemo() {
  const [toasts, setToasts] = useState(0);

  return (
    <div className="showcase-item-surface showcase-item-surface--demo showcase-item-surface--demo-toast">
      <div className="toast-stage">
        <div className="toaster" aria-live="polite">
          {Array.from({ length: toasts }).map((_, i) => (
            <div
              key={i}
              className="toast"
              style={{ '--offset': toasts - 1 - i } as CSSProperties}
            >
              <span className="toast-title">Event Created</span>
              <span className="toast-desc">Monday, January 3rd at 6:00pm</span>
            </div>
          ))}
        </div>
        <div className="toast-actions">
          <button type="button" className="toast-add" onClick={() => setToasts(toasts + 1)}>
            Add toast
          </button>
          {toasts > 0 ? (
            <button
              type="button"
              className="toast-add toast-add--quiet"
              onClick={() => setToasts(0)}
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>
      <DemoHint
        hover="Click Add toast. The stack slides. Click again before it finishes: it changes direction."
        tap="Tap Add toast. Stack slides. Tap again to reverse."
      />
    </div>
  );
}

const DEMOS = [
  { title: 'Simple transform', Demo: SimpleTransformDemo },
  { title: 'Card hover', Demo: CardHoverDemo },
  { title: 'Download arrow', Demo: DownloadArrowDemo },
  { title: 'Toast', Demo: ToastDemo },
];

export default function AnimateExperiments({ onBack, backLabel = 'Back to Home' }: AnimateExperimentsProps) {
  return (
    <article className="project-page">
      <header className="project-header">
        <div className="project-page-inset">
          <h1 className="project-title">Animate</h1>
        </div>
      </header>

      <div className="project-page-inset">
        <div className="project-surface">
          <div className="project-content">
            {DEMOS.map(({ title, Demo }) => (
              <section className="project-section" key={title}>
                <h2>{title}</h2>
                <Demo />
              </section>
            ))}
          </div>
        </div>

        <button className="project-back project-back--after" onClick={onBack}>
          <BackArrowIcon />
          {backLabel}
        </button>
      </div>
    </article>
  );
}
