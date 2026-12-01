'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export default function WorkList({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const animations: Animation[] = [];
    const stop = () => animations.forEach(animation => animation.cancel());
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (preference.matches) return;
      Array.from(node.children).forEach((row, i) => {
        animations.push(row.animate([{ opacity: 0, translate: '0 .5rem' }, { opacity: 1, translate: '0 0' }],
          { duration: 240, delay: i * 30, easing: 'ease-out', fill: 'backwards' }));
      });
    });
    observer.observe(node);
    preference.addEventListener('change', stop);
    return () => { observer.disconnect(); preference.removeEventListener('change', stop); stop(); };
  }, []);
  return <div ref={list} className="project-index">{children}</div>;
}
