'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function ScrollMain({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const landing = document.getElementById(location.hash.slice(1));
    media.add('(prefers-reduced-motion: no-preference)', () => {
      for (const section of root.querySelectorAll<HTMLElement>('[data-reveal]')) {
        if (landing && root.contains(landing) && (section.contains(landing) || (section.compareDocumentPosition(landing) & Node.DOCUMENT_POSITION_FOLLOWING))) continue;
        const type = section.dataset.reveal;
        const items = Array.from(section.children);
        if (type === 'rows') {
          items.forEach((item, index) => gsap.from(item, {
            y: 16, opacity: .35, duration: .32, delay: (index % 3) * .03,
            ease: 'power2.out', clearProps: 'transform,opacity',
            scrollTrigger: {trigger: item, start: 'top 92%', once: true},
          }));
        } else {
          gsap.from(items, {
            y: type === 'gallery' ? 32 : 14, opacity: .4, duration: .48,
            stagger: .03, ease: 'power2.out', clearProps: 'transform,opacity',
            scrollTrigger: {trigger: section, start: 'top 88%', once: true},
          });
        }
      }
    }, root);
    return () => media.revert();
  }, []);
  return <main ref={ref} id="main" className={className}>{children}</main>;
}
