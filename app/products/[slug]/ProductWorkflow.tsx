'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './product.module.css';

type Props = { steps: readonly (readonly [string, string])[] };

function useTimeline<T extends HTMLElement>() {
  const list = useRef<T>(null);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      Array.from(root.children).forEach((row) => {
        const segment = row.querySelector('[data-segment]');
        const node = row.querySelector('[data-node]');
        if (node) gsap.from(node, {
          opacity: .35, duration: .18,
          scrollTrigger: { trigger: node, start: 'center 72%', toggleActions: 'play none none reverse' },
        });
        if (segment) gsap.from(segment, {
          scaleY: 0, ease: 'none',
          scrollTrigger: { trigger: segment.parentElement, start: 'top 72%', end: 'bottom 72%', scrub: true },
        });
      });
    });
    return () => media.revert();
  }, []);

  return list;
}

function TimelineMarker({ last }: { last: boolean }) {
  return <>
    {!last && <span className={styles.track} aria-hidden="true"><i data-segment /></span>}
    <span className={styles.dot} data-node aria-hidden="true" />
  </>;
}

export function ProjectFacts({ facts }: { facts: readonly { label: string; value: string }[] }) {
  const list = useTimeline<HTMLDListElement>();
  return <dl ref={list} className={styles.facts}>{facts.map((fact, index) =>
    <div key={fact.label}>
      <dt><TimelineMarker last={index === facts.length - 1} />{fact.label}</dt>
      <dd>{fact.value}</dd>
    </div>
  )}</dl>;
}

export function ProductWorkflow({ steps }: Props) {
  const list = useTimeline<HTMLOListElement>();
  return <ol ref={list} className={styles.steps} role="list">
    {steps.map(([title, explanation], index) => <li key={title}>
      <TimelineMarker last={index === steps.length - 1} />
      <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div data-copy><h3>{title}</h3><p>{explanation}</p></div>
    </li>)}
  </ol>;
}
