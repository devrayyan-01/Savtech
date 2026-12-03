'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './product.module.css';

type Props = { steps: readonly (readonly [string, string])[] };

export function ProductWorkflow({ steps }: Props) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      Array.from(root.children).forEach((row) => {
        const segment = row.querySelector('[data-segment]');
        if (segment) {
          gsap.from(segment, {
            scaleY: 0, duration: .36, ease: 'power2.out',
            scrollTrigger: { trigger: row, start: 'top 78%', once: true },
          });
        }
        gsap.from(row.querySelector('[data-copy]'), {
          y: 8, opacity: 0.45, duration: 0.3, ease: 'power2.out',
          scrollTrigger: { trigger: row, start: 'top 78%', once: true },
        });
      });
    });
    return () => media.revert();
  }, []);

  return <ol ref={list} className={styles.steps} role="list">
    {steps.map(([title, explanation], index) => <li key={title}>
      {index < steps.length - 1 && <span className={styles.track} aria-hidden="true"><i data-segment /></span>}
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div data-copy><h3>{title}</h3><p>{explanation}</p></div>
    </li>)}
  </ol>;
}
