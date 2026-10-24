import { HOME_WORK, type WorkEntry } from '../lib/workCatalog';
import './SelectedWork.css';

interface SelectedWorkProps {
  onPageChange?: (page: string | null) => void;
  onOpenStudy?: () => void;
}

function CardCopy({ item }: { item: WorkEntry }) {
  return (
    <>
      <h3 className="work-card-title">{item.title}</h3>
      {item.homeMeta ? <p className="work-card-meta">{item.homeMeta}</p> : null}
      {item.summary ? <p className="work-card-summary">{item.summary}</p> : null}
    </>
  );
}

export default function SelectedWork({ onPageChange, onOpenStudy }: SelectedWorkProps) {
  return (
    <section className="selected-work" id="selected-work" aria-labelledby="selected-work-title">
      <div className="selected-work-inner">
        <h2 id="selected-work-title" className="selected-work-label">
          Selected work
        </h2>
        <div className="selected-work-list">
          {HOME_WORK.map((item) =>
            item.page ? (
              <button
                key={item.id}
                type="button"
                className="work-card work-card--link"
                onClick={() => onPageChange?.(item.page ?? null)}
              >
                <CardCopy item={item} />
              </button>
            ) : (
              <article key={item.id} className="work-card">
                <CardCopy item={item} />
              </article>
            ),
          )}
        </div>
        <p className="selected-work-note">
          Ghostty and other writing live on the{' '}
          <button type="button" className="selected-work-note-link" onClick={onOpenStudy}>
            Study Case
          </button>{' '}
          page, not on home.
        </p>
      </div>
    </section>
  );
}
