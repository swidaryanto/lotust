import { useEffect, useState } from 'react';
import './StudyCases.css';
import { hasSanityConfig, sanityClient } from '../lib/sanity';

interface Case {
    id: number;
    title: string;
    subtitle: string;
    date: string;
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
        title: "Optimizing Promo Visibility for Melaka Catalog",
        subtitle: "Enhancing merchant discovery through strategic layout improvements.",
        date: "December 31, 2025",
        page: "promo-visibility"
    },
    {
        id: 2,
        title: "What is Flowchart?",
        subtitle: "A comprehensive guide to visualizing processes and logic.",
        date: "January 1, 2026",
        page: "flowchart"
    },
    {
        id: 3,
        title: "Integrate ChatGPT to Melaka",
        subtitle: "Leveraging AI to assist seamless merchant interactions.",
        date: "January 16, 2026",
        page: "chatgpt-coming-soon"
    }
];

const staticExperiments: Case[] = [
    {
        id: 1,
        title: "Try Ghostty",
        subtitle: "Fast, feature-rich, and cross-platform terminal emulator.",
        date: "February 16, 2016",
        page: "chatgpt-coming-soon"
    }
];

export default function StudyCases({ onPageChange }: StudyCasesProps) {
    const [cases, setCases] = useState<Case[]>([]);
    const [experiments, setExperiments] = useState<Case[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!sanityClient || !hasSanityConfig) {
            setCases(staticCases);
            setExperiments(staticExperiments);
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

        const formatDate = (value?: string) => {
            if (!value) return '';
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return '';
            return new Intl.DateTimeFormat('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            }).format(date);
        };

        const slugToPage = (slug?: string): string | undefined => {
            if (!slug) return undefined;
            const map: Record<string, string> = {
                'what-is-flowchart': 'flowchart',
                'integrate-chatgpt-to-melaka': 'chatgpt-coming-soon'
            };
            return map[slug] ?? `cms-post:${slug}`;
        };

        const toCaseItem = (item: CmsCase, index: number): Case => ({
            id: index + 1,
            title: item.title,
            subtitle: item.subtitle || '',
            date: formatDate(item.publishedAt),
            page: slugToPage(item.slug)
        });

        sanityClient.fetch<CmsCase[]>(query)
            .then((items) => {
                if (!items?.length) {
                    setCases(staticCases);
                    setExperiments(staticExperiments);
                    return;
                }

                const projectItems = items.filter((item) => item._type !== 'experiment' && item.category !== 'Experiment');
                const experimentItems = items.filter((item) => item._type === 'experiment' || item.category === 'Experiment');

                if (projectItems.length) {
                    setCases(projectItems.map(toCaseItem));
                } else {
                    setCases(staticCases);
                }

                if (experimentItems.length) {
                    setExperiments(experimentItems.map(toCaseItem));
                } else {
                    setExperiments(staticExperiments);
                }
            })
            .catch(() => {
                setCases([]);
                setExperiments([]);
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
                    <div
                        key={item.id}
                        className={`sc-item ${item.page ? 'sc-item-clickable' : ''}`}
                        onClick={() => handleItemClick(item)}
                    >
                        <div className="sc-item-header">
                            <h3 className="sc-item-title">{item.title}</h3>
                            {item.page && (
                                <svg className="external-link-icon internal-link" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14"></path>
                                    <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            )}
                        </div>
                        <p className="sc-item-subtitle">{item.subtitle}</p>
                        <span className="sc-item-date">{item.date}</span>
                    </div>
                ))}
            </div>

            <div className="sc-header-group sc-header-group-spaced">
                <h2 className="sc-label">
                    Experiments
                </h2>
                <div className="sc-separator"></div>
            </div>

            <div className="sc-list">
                {isLoading && <p className="sc-item-subtitle">Loading experiments...</p>}
                {!isLoading && experiments.length === 0 && <p className="sc-item-subtitle">No experiments published yet.</p>}
                {experiments.map((item) => (
                    <div
                        key={item.id}
                        className={`sc-item ${item.page ? 'sc-item-clickable' : ''}`}
                        onClick={() => handleItemClick(item)}
                    >
                        <div className="sc-item-header">
                            <h3 className="sc-item-title">{item.title}</h3>
                            {item.page && (
                                <svg className="external-link-icon internal-link" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14"></path>
                                    <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            )}
                        </div>
                        <p className="sc-item-subtitle">{item.subtitle}</p>
                        <span className="sc-item-date">{item.date}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
