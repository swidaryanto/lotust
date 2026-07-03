import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './Resume.css';

interface Experience {
    company: string;
    roles: {
        title: string;
        period: string;
        description: string[];
    }[];
}

const companySubtitles: Record<string, string> = {
    Hypefast: "House of Brands. Monk's Hill-backed. Series A-funded ($103mio raised)",
    PasarPolis: "Indonesia's Insurance Technology company. Series B-funded ($79mio raised)",
    "Manuva (Formerly Tjetak)": "Indonesia's SME manufacturing platform."
};

const companyLinks: Record<string, string> = {
    Hypefast: "https://www.hypefast.id/",
    PasarPolis: "https://pasarpolis.io/",
    "Manuva (Formerly Tjetak)": "https://manuva.com/id"
};

const experiences: Experience[] = [
    {
        company: "Hypefast",
        roles: [
            {
                title: "Senior Product Designer / Early Developer",
                period: "06/2025 - Present",
                description: [
                    "Built Internal tools use Copilot (Vibe Coding).",
                    "Built 3 D2C websites from 0→1, shipped admin features and improvements for D2C Websites using Claude Code, slashing dev cycles by 70% (from 1 week to 2 days).",
                    "Built an AI‑powered B2B SaaS workflow using Figma and MCP design, cutting page creation time from a day to under 1 hour per page in localhost and Figma for rapid prototyping and reducing design–dev cycles by 90%.",
                    "Leveraged AI tools to cut copywriting and research time by 80% (6 hrs → <1 hr), while streamlining Webflow management to reduce engineering effort on landing pages."
                ]
            },
            {
                title: "Product Designer II, Sr. Associate",
                period: "08/2022 - 06/2025",
                description: [
                    "Led the redesign of Melaka's catalog experience, driving a 200% revenue increase in 4 months after pilot for partnered brands through improved navigation and checkout flow.",
                    "Led the creation of a design system to increase design velocity by 300% to the design team.",
                    "Mentored product design interns and conducted user research to validate decisions, ensuring a data-driven UX approach across all platforms."
                ]
            }
        ]
    },
    {
        company: "PasarPolis",
        roles: [
            {
                title: "Senior UI/UX Designer",
                period: "03/2022 - 08/2022",
                description: [
                    "Refined and scaled the PasarPolis Mitra design system, ensuring 100% consistency across new features while accelerating design-to-development handoff by 40%.",
                    "Led the redesign of the PasarPolis Mitra app, enhancing UX for 60k+ insurance agents — driving improved engagement and higher sales conversion rates across the platform."
                ]
            },
            {
                title: "UI/UX Designer",
                period: "04/2021 - 03/2022",
                description: [
                    "Conducted A/B testing and data-driven UX research to optimize key policy purchase flows, reducing friction and increasing conversion through validated design decisions.",
                    "Collaborated cross-functionally with PMs and engineers to translate business goals into intuitive designs, delivering interactive design and prototypes that aligned vision with technical feasibility."
                ]
            }
        ]
    },
    {
        company: "Manuva (Formerly Tjetak)",
        roles: [
            {
                title: "Product Manager",
                period: "12/2020 - 04/2021",
                description: [
                    "Led end-to-end design and testing across digital products, shipping seamless experiences at launch while iterating post-launch. Oversaw a PWA for 3PP Tjetak Partner that improved usability and efficiency."
                ]
            },
            {
                title: "Product Designer",
                period: "07/2019 - 11/2020",
                description: [
                    "Designed and delivered intuitive internal platforms that improved team efficiency by 35%, enabling faster task completion and reducing operational friction across departments.",
                    "Directed the end-to-end design and testing of digital products, including a PWA for 3PP Tjetak Partner, enhancing usability and driving measurable post-launch improvements.",
                    "Conducted in-depth user research and usability testing, translating insights into actionable enhancements that increased engagement and optimized key user flows."
                ]
            }
        ]
    },
    {
        company: "Vouch Concierge",
        roles: [
            {
                title: "UI Designer Freelance (Remote)",
                period: "12/2019 - 01/2020",
                description: [
                    "Improved the experience of the Booking Facility dashboard and Web Chatbot."
                ]
            }
        ]
    },
    {
        company: "Seekmi",
        roles: [
            {
                title: "UI Designer",
                period: "11/2018 - 07/2019",
                description: [
                    "Created UI design for Seekmi Partners Website and UI Android Mobile Platform for Seekmi Drivers.",
                    "Explored many features in Figma during my first job at a startup."
                ]
            }
        ]
    }
];

export default function Resume() {
    const [isExpanded, setIsExpanded] = useState(false);
    const hiddenExperienceRef = useRef<HTMLDivElement | null>(null);
    const [collapseHeight, setCollapseHeight] = useState(0);

    useEffect(() => {
        const updateHeight = () => {
            setCollapseHeight(hiddenExperienceRef.current?.scrollHeight || 0);
        };

        updateHeight();
        window.addEventListener('resize', updateHeight);
        return () => {
            window.removeEventListener('resize', updateHeight);
        };
    }, []);

    const renderExperienceItem = (exp: Experience, idx: number) => (
        <div key={`${exp.company}-${idx}`} className="experience-item">
            {companyLinks[exp.company] ? (
                <div className="company-header">
                    <a
                        className="company-name company-name-link"
                        href={companyLinks[exp.company]}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <span>{exp.company}</span>
                        <svg
                            className="company-link-icon"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M7 17L17 7"></path>
                            <path d="M7 7h10v10"></path>
                        </svg>
                    </a>
                    <p className="company-subtitle">{companySubtitles[exp.company]}</p>
                </div>
            ) : (
                <div className="company-header">
                    <h3 className="company-name">{exp.company}</h3>
                    {companySubtitles[exp.company] && (
                        <p className="company-subtitle">{companySubtitles[exp.company]}</p>
                    )}
                </div>
            )}
            {exp.roles.map((role, rIdx) => (
                <div key={rIdx} className="role-item">
                    <div className="role-header">
                        <span className="role-title">{role.title}</span>
                        <span className="role-period">{role.period}</span>
                    </div>
                    <ul className="role-description">
                        {role.description.map((desc, dIdx) => (
                            <li key={dIdx}>{desc}</li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );

    return (
        <section className="resume-section resume-entry">
            <h1 className="sr-only">Resume</h1>
            <div className="experience-list">
                <div className="work-experience-header">
                    <h2 className="work-experience-label">Work Experience</h2>
                </div>
                {experiences.slice(0, 1).map((exp, idx) => renderExperienceItem(exp, idx))}
                <button
                    type="button"
                    className={`resume-experience-toggle${isExpanded ? ' expanded' : ''}`}
                    onClick={() => setIsExpanded((prev) => !prev)}
                    aria-expanded={isExpanded}
                    aria-controls="resume-more-experience"
                    aria-label={isExpanded ? 'Collapse experience' : 'Expand experience'}
                >
                    <span className="resume-experience-toggle-text">Show more experience</span>
                    <svg
                        className="resume-experience-chevron"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </button>
                <div
                    id="resume-more-experience"
                    className={`experience-collapse${isExpanded ? ' expanded' : ''}`}
                    style={{ '--collapse-height': `${collapseHeight}px` } as CSSProperties}
                >
                    <div ref={hiddenExperienceRef} className="experience-collapse-inner">
                        {experiences.slice(1).map((exp, idx) => renderExperienceItem(exp, idx + 1))}
                    </div>
                </div>
            </div>

            <div className="resume-grid">
                <div className="resume-column">
                    <div className="resume-header-group">
                        <h2 className="resume-label">Skills</h2>
                        <div className="resume-separator"></div>
                    </div>
                    <ul className="resume-list">
                        <li>Design Strategy & Leadership</li>
                        <li>Design Systems & Component Libraries</li>
                        <li>Interaction Design & Prototyping</li>
                        <li>Design Handoffs & Developer Collaboration</li>
                        <li>User Research & Usability Testing</li>
                        <li>Front-End Fundamentals (HTML/CSS/JS)</li>
                        <li>AI-Integrated Product Design</li>
                    </ul>
                </div>
                <div className="resume-column">
                    <div className="resume-header-group">
                        <h2 className="resume-label">Tools</h2>
                        <div className="resume-separator"></div>
                    </div>
                    <ul className="resume-list">
                        <li>Design: Figma, Cursor</li>
                        <li>AI Coding & Prototyping: Claude, Codex</li>
                        <li>Project Management: JIRA, Confluence</li>
                        <li>Analytics: Amplitude, PostHog</li>
                        <li>Research: Perplexity, GPT</li>
                        <li>Copywriting: DeepSeek</li>
                    </ul>
                </div>
            </div>

            <div className="resume-grid resume-grid-secondary">
                <div className="resume-column">
                    <div className="resume-header-group">
                        <h2 className="resume-label">Mentorship</h2>
                        <div className="resume-separator"></div>
                    </div>
                    <div className="mentorship-item">
                        <p className="mentor-org">DBS Foundation by Dicoding 2026</p>
                        <p className="mentor-role">UI/UX Project Advisor - University</p>
                    </div>
                    <div className="mentorship-item">
                        <p className="mentor-org">DBS Foundation by Dicoding 2026</p>
                        <p className="mentor-role">UI/UX Project Advisor - High School</p>
                    </div>
                    <div className="mentorship-item">
                        <p className="mentor-org">DBS Foundation by Dicoding 2025</p>
                        <p className="mentor-role">UI/UX Project Advisor - University</p>
                    </div>
                    <div className="mentorship-item">
                        <p className="mentor-org">Bangkit Academy 2024</p>
                        <p className="mentor-role">Non-Tech Advisor (UI/UX) - University</p>
                    </div>
                </div>
                <div className="resume-column">
                    <div className="resume-header-group">
                        <h2 className="resume-label">Speaker</h2>
                        <div className="resume-separator"></div>
                    </div>
                    <div className="edu-item">
                        <p className="edu-title">PIDI Digdaya x Hackathon 2026</p>
                        <p className="edu-school">Design Thinking Trainer</p>
                    </div>
                    <div className="edu-item">
                        <p className="edu-title">Alumni Mengajar Series ITTP 2021</p>
                        <p className="edu-school">Introduction to Product Management</p>
                    </div>
                </div>
            </div>

            <div className="resume-grid resume-grid-secondary">
                <div className="resume-column">
                    <div className="resume-header-group">
                        <h2 className="resume-label">Education</h2>
                        <div className="resume-separator"></div>
                    </div>
                    <div className="edu-item">
                        <p className="edu-title">Business Management, Master’s Degree</p>
                        <p className="edu-school">Telkom University</p>
                    </div>
                    <div className="edu-item">
                        <p className="edu-title">Computer Science, Bachelor Degree</p>
                        <p className="edu-school">Telkom University Purwokerto</p>
                    </div>
                </div>
                <div className="resume-column">
                    <div className="resume-header-group languages-header-group">
                        <h2 className="resume-label">Languages</h2>
                        <div className="resume-separator"></div>
                    </div>
                    <ul className="resume-list">
                        <li>Indonesia (Fluent)</li>
                        <li>English (Professional)</li>
                        <li>Japanese (Beginner)</li>
                    </ul>
                </div>
            </div>
            <blockquote className="resume-collab">
                <p><em>I love partnering with founders and teams to ship real products, fast. If you'd like to collaborate, validate an idea, or refine a product experience, connect with me on <a href="https://www.linkedin.com/in/mseptianwidaryanto/">LinkedIn</a>.</em></p>
            </blockquote>
        </section>
    );
}
