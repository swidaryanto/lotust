import { useEffect, useState } from 'react';
import './StudyCases.css';
import { hasSanityConfig, sanityClient } from '../lib/sanity';

interface Case {
    id: number;
    reactKey: string;
    title: string;
    year: string;
    page?: string;
}

interface StudyCasesProps {
    onPageChange?: (page: string | null) => void;
}

interface CmsCase {
    _id: string;
    _type: string;
    title: string;
    subtitle?: string;
    publishedAt?: string;
    category?: string;
    slug?: string;
}

const staticCases: Case[] = [
    {
        id: 1,
        reactKey: 'static-project-promo-visibility',
        title: "Optimizing Promo Visibility for Melaka Catalog",
        year: "2025",
        page: "promo-visibility"
    },
    {
        id: 2,
        reactKey: 'static-project-what-is-flowchart',
        title: "What is Flowchart?",
        year: "2026",
        page: "cms-post:what-is-flowchart"
    },
    {
        id: 3,
        reactKey: 'static-project-chatgpt-coming-soon',
        title: "Integrate ChatGPT to Melaka",
        year: "2026",
        page: "chatgpt-coming-soon"
    }
];

const staticWritings: Case[] = [
    {
        id: 1,
        reactKey: 'static-writing-try-ghostty',
        title: "Try Ghostty",
        year: "2026",
        page: "chatgpt-coming-soon"
    }
];

export default function StudyCases({ onPageChange }: StudyCasesProps) {
    const [cases, setCases] = useState<Case[]>([]);
    const [writings, setWritings] = useState<Case[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!sanityClient || !hasSanityConfig) {
            setCases(staticCases);
            setWritings(staticWritings);
            setIsLoading(false);
            return;
        }

        const query = `*[_type in ["post", "project", "caseStudy", "experiment"] && !(_id in path("drafts.**"))] | order(coalesce(publishedAt, _createdAt) desc){
            _id,
            _type,
            title,
            subtitle,
            publishedAt,
            category,
            "slug": slug.current
        }`;

        const formatYear = (value?: string) => {
            if (!value) return '';
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return '';
            return String(date.getUTCFullYear());
        };

        const slugToPage = (slug?: string): string | undefined => {
            if (!slug) return undefined;
            const map: Record<string, string> = {
                'integrate-chatgpt-to-melaka': 'chatgpt-coming-soon'
            };
            return map[slug] ?? `cms-post:${slug}`;
        };

        const isWritingItem = (item: CmsCase) =>
            item._type === 'experiment' || item.category === 'Experiment' || item.category === 'Writing';

        const toCaseItem = (item: CmsCase, index: number): Case => ({
            id: index + 1,
            reactKey: item._id || item.slug || `${item.title}-${index}`,
            title: item.title,
            year: formatYear(item.publishedAt),
            page: slugToPage(item.slug)
        });

        sanityClient.fetch<CmsCase[]>(query)
            .then((items) => {
                if (!items?.length) {
                    setCases(staticCases);
                    setWritings(staticWritings);
                    return;
                }

                const projectItems = items.filter((item) => !isWritingItem(item));
                const writingItems = items.filter((item) => isWritingItem(item));

                if (projectItems.length) {
                    setCases(projectItems.map((item, index) => toCaseItem(item, index)));
                } else {
                    setCases(staticCases);
                }

                if (writingItems.length) {
                    setWritings(writingItems.map((item, index) => toCaseItem(item, index)));
                } else {
                    setWritings(staticWritings);
                }
            })
            .catch(() => {
                setCases(staticCases);
                setWritings(staticWritings);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    const handleItemClick = (item: Case) => {
        if (item.page && onPageChange) {
            onPageChange(item.page);
        }
    };

    return (
        <section className="study-cases-section study-cases-entry">
            <div className="sc-header-group">
                <h2 className="sc-label">
                    Projects
                </h2>
                <div className="sc-separator"></div>
            </div>

            <div className="sc-list">
                {isLoading && <p className="sc-item-subtitle">Loading projects...</p>}
                {!isLoading && cases.length === 0 && <p className="sc-item-subtitle">No projects published yet.</p>}
                {cases.map((item) => (
                    <button
                        key={item.reactKey}
                        type="button"
                        className={`sc-item ${item.page ? 'sc-item-clickable' : ''}`}
                        onClick={() => handleItemClick(item)}
                    >
                        <div className="sc-item-header">
                            <span className="sc-item-year">{item.year || '—'}</span>
                            <h3 className="sc-item-title">{item.title}</h3>
                            {item.page && (
                                <svg className="external-link-icon internal-link" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14"></path>
                                    <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            )}
                        </div>
                    </button>
                ))}
            </div>

            <div className="sc-header-group sc-header-group-spaced">
                <h2 className="sc-label">
                    Writings
                </h2>
                <div className="sc-separator"></div>
            </div>

            <div className="sc-list">
                {isLoading && <p className="sc-item-subtitle">Loading writings...</p>}
                {!isLoading && writings.length === 0 && <p className="sc-item-subtitle">No writings published yet.</p>}
                {writings.map((item) => (
                    <button
                        key={item.reactKey}
                        type="button"
                        className={`sc-item ${item.page ? 'sc-item-clickable' : ''}`}
                        onClick={() => handleItemClick(item)}
                    >
                        <div className="sc-item-header">
                            <span className="sc-item-year">{item.year || '—'}</span>
                            <h3 className="sc-item-title">{item.title}</h3>
                            {item.page && (
                                <svg className="external-link-icon internal-link" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14"></path>
                                    <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            )}
                        </div>
                    </button>
                ))}
            </div>

            <div className="home-cta">
                <p className="home-cta-title">Want to work together?</p>
                <p className="home-cta-body">
                    I’m open to full-time roles, and available for freelance or mentoring.
                    Reach me at <a href="mailto:septianwidaryanto@gmail.com">septianwidaryanto@gmail.com</a> or
                    <a href="https://linkedin.com/in/septianwidaryanto"> LinkedIn</a>.
                </p>
            </div>
        </section>
    );
}
