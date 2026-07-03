import './StudyCases.css';
import MdToPptCardImage from '../assets/md to ppt.png';
import IloJournalCardImage from '../assets/ilo-journal-2.png';
import PomodoroCardImage from '../assets/pomodoro.png';
import GradientCardImage from '../assets/gradient.png';
import HiraCardImage from '../assets/hira.png';
import CookieCardImage from '../assets/cookie.png';

interface Activity {
    id: number;
    title: string;
    subtitle: string;
    link: string;
    image?: string;
    imageSize?: 'cover' | 'contain';
    imagePosition?: string;
}

const activities: Activity[] = [
    {
        id: 5,
        title: "MD to PPT",
        subtitle: "A free tool to convert MD to PPT, with no login required.",
        link: "https://emditoppt.vercel.app/?theme=nocturne&slide=6",
        image: MdToPptCardImage,
        imageSize: 'cover',
        imagePosition: 'center'
    },
    {
        id: 1,
        title: "Ilo Journal",
        subtitle: "A digital journaling experience focused on simplicity and mindfulness.",
        link: "https://ilojournal.vercel.app/",
        image: IloJournalCardImage,
        imageSize: 'cover',
        imagePosition: 'center'
    },
    {
        id: 3,
        title: "Pomodoro Lofi (Figma Make)",
        subtitle: "A productivity tool combining Pomodoro technique with relaxing lofi aesthetics.",
        link: "https://berry-throb-71228815.figma.site/",
        image: PomodoroCardImage,
        imageSize: 'cover',
        imagePosition: 'center'
    },
    {
        id: 4,
        title: "Animated Gradient (Figma Make)",
        subtitle: "Experimenting with smooth, dynamic gradient transitions for web interfaces.",
        link: "https://emboss-mocha-80930300.figma.site",
        image: GradientCardImage,
        imageSize: 'cover',
        imagePosition: 'center'
    },
    {
        id: 2,
        title: "Hiragana Practice",
        subtitle: "A simple app to practice hiragana quickly.",
        link: "https://hiraganaseptian.lovable.app/",
        image: HiraCardImage,
        imageSize: 'cover',
        imagePosition: 'center'
    },
    {
        id: 6,
        title: "Cursor Cookie",
        subtitle: "A playful cursor-driven cookie focused on motion.",
        link: "https://cookieee.lovable.app/",
        image: CookieCardImage,
        imageSize: 'cover',
        imagePosition: 'center'
    }
];

export default function ActivitySpace() {
    return (
        <section className="study-cases-section activity-space-entry">
            <h1 className="sr-only">Projects</h1>
            <div className="activity-v1-grid">
                {activities.map((item) => (
                    <a
                        key={item.id}
                        href={item.link}
                        className="activity-v1-item"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <div
                            className="activity-v1-card"
                            style={item.image ? {
                                backgroundImage: `url(${item.image})`,
                                backgroundSize: item.imageSize || 'cover',
                                backgroundPosition: item.imagePosition || 'center',
                            } : undefined}
                        >
                            <span className="activity-v1-pill">{item.title}</span>
                            <span className="activity-v1-icon" aria-hidden="true">
                                ↗
                            </span>
                        </div>
                        <p className="activity-v1-subtitle">{item.subtitle}</p>
                    </a>
                ))}
            </div>
        </section>
    );
}
