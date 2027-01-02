import { useEffect, useRef } from 'react';
import './OpenLabButton.css';

export default function OpenLabButton({ href }: { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const button = ref.current;
    if (!button) return;

    const observer = new IntersectionObserver(([entry]) => {
      button.toggleAttribute('data-visible', entry.intersectionRatio >= 0.75);
    }, { threshold: 0.75 });
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

  return (
    <a ref={ref} className="lab-open" href={href} target="_blank" rel="noopener">
      <span className="lab-shimmer" aria-hidden="true" />
      Open Lab
    </a>
  );
}
