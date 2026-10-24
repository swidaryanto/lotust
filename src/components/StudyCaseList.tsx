import SiteNav from './SiteNav';
import { WORK_ENTRIES, type WorkEntry } from '../lib/workCatalog';
import './StudyCaseList.css';

interface StudyCaseListProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onPageChange?: (page: string | null) => void;
}

function RowCopy({ item }: { item: WorkEntry }) {
  return (
    <>
      <div className="study-row-title">
        <h2>{item.title}</h2>
        {item.pinned ? <span className="study-pin">Pinned</span> : null}
      </div>
      <p className="study-row-meta">{item.listMeta}</p>
    </>
  );
}

export default function StudyCaseList({ activeTab, onTabChange, onPageChange }: StudyCaseListProps) {
  return (
    <div className="study-page">
      <div className="study-page-inner">
        <SiteNav activeTab={activeTab} onTabChange={onTabChange} tone="inverse" />
        <main id="main-content">
          <h1 className="study-page-title">Study Case</h1>
          <ul className="study-list">
            {WORK_ENTRIES.map((item) => (
              <li key={item.id} className="study-list-item">
                {item.page ? (
                  <button
                    type="button"
                    className="study-row study-row--link"
                    onClick={() => onPageChange?.(item.page ?? null)}
                  >
                    <RowCopy item={item} />
                  </button>
                ) : (
                  <div className="study-row">
                    <RowCopy item={item} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </main>
      </div>
    </div>
  );
}
