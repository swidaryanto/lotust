import { useLayoutEffect, useRef } from 'react';

export function useOnceVisible<T extends HTMLElement>(onArm?: (node: T) => void) {
  const ref = useRef<T>(null);
  const onArmRef = useRef(onArm);
  onArmRef.current = onArm;

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || node.dataset.inview === 'true') return;

    const arm = () => {
      if (node.dataset.inview === 'true') return;
      onArmRef.current?.(node);
      node.dataset.inview = 'true';
    };

    const rect = node.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.96 && rect.bottom > 0;
    if (inView) {
      arm();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          arm();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return ref;
}
