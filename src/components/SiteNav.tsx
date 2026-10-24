import './SiteNav.css';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'study', label: 'Study Case' },
  { id: 'resume', label: 'Resume' },
] as const;

interface SiteNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tone?: 'inverse' | 'default';
}

export default function SiteNav({ activeTab, onTabChange, tone = 'inverse' }: SiteNavProps) {
  return (
    <nav className={`site-nav site-nav--${tone}`} aria-label="Primary">
      {LINKS.map((link) => {
        const active = activeTab === link.id;
        return (
          <button
            key={link.id}
            type="button"
            className={active ? 'site-nav-link is-active' : 'site-nav-link'}
            aria-current={active ? 'page' : undefined}
            onClick={() => onTabChange(link.id)}
          >
            {link.label}
          </button>
        );
      })}
    </nav>
  );
}
