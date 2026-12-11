'use client';

import Link from 'next/link';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CSSProperties } from 'react';
import type { PortfolioSlide } from '../../lib/portfolio-images';
import { coverSizes, portfolioImageSources } from '../../lib/portfolio-images';
import styles from './portfolio.module.css';

const lanes = [-31, 17, -8, 29, -26, 7, 32, -17, 18, -32, 1, 25];

function ProjectCard({ entry, index, motion }: { entry: PortfolioSlide; index: number; motion: boolean }) {
  return <Link href={entry.href} className={motion ? styles.frame : styles.staticFrame}
    data-project={entry.id}
    style={motion ? {'--lane': `${lanes[index % lanes.length]}vw`, '--order': index} as CSSProperties : undefined}>
    <span className={styles.frameArt}>
      <img src={entry.image} srcSet={portfolioImageSources(entry)}
        sizes={coverSizes}
        alt={entry.alt} loading={index < 3 ? 'eager' : 'lazy'} decoding="async" draggable={false}/>
    </span>
    <span className={styles.frameCaption}><span>{String(index + 1).padStart(2, '0')} / {entry.service}</span><strong>{entry.title}</strong></span>
  </Link>;
}

export default function PortfolioDeck({ entries, motion = true }: { entries: PortfolioSlide[]; motion?: boolean }) {
  const scene = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!motion || !scene.current) return;
    const stage = scene.current;
    const frames = Array.from(stage.querySelectorAll<HTMLElement>(`.${styles.frame}`));
    const letters = Array.from(stage.querySelectorAll<HTMLElement>(`.${styles.stageHead} h1 span`));
    const hint = stage.querySelector<HTMLElement>(`.${styles.stageHint}`);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 64rem) and (pointer: fine)');
    let timeline: gsap.core.Timeline | undefined;
    let mobileTweens: gsap.core.Tween[] = [];

    const build = () => {
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      mobileTweens.forEach(tween => { tween.scrollTrigger?.kill(); tween.kill(); });
      mobileTweens = [];
      stage.removeAttribute('data-motion-ready');
      gsap.set(frames, { clearProps: 'transform,opacity' });
      gsap.set(letters, { clearProps: 'transform,opacity' });
      if (hint) gsap.set(hint, { clearProps: 'opacity,visibility' });
      frames.forEach(frame => { frame.removeAttribute('aria-hidden'); frame.removeAttribute('tabindex'); });
      if (reduced.matches || !frames.length) return;

      gsap.registerPlugin(ScrollTrigger);
      if (!desktop.matches) {
        mobileTweens = frames.map((frame, index) => gsap.fromTo(frame,
          { y: 58, rotation: index % 2 ? 4 : -4, scale: .96 },
          { y: 0, rotation: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'top 58%', scrub: true } }));
        return;
      }
      frames.forEach(frame => { frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1; });
      const height = () => window.innerHeight;
      stage.setAttribute('data-motion-ready', '');
      timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.round(height() * (frames.length * 0.62 + 1.8))}`,
          scrub: true,
          pin: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      letters.forEach((letter, index) => timeline!.fromTo(letter,
        { y: () => height() * .25 },
        { y: 0, duration: 3.8, immediateRender: true }, index * .7));
      if (hint) timeline.to(hint, { autoAlpha: 0, duration: 1 }, .5);
      frames.forEach((frame, index) => {
        const start = index * 0.78;
        const tilt = index % 2 ? 20 : -20;
        timeline!.fromTo(frame,
          { xPercent: -50, yPercent: -50, y: () => height() * (0.5 + 0.2 * index), rotation: tilt, scale: 0.8 },
          { y: () => -height() * 0.8, rotation: -tilt * 0.25, scale: 1, duration: 5.2, immediateRender: true },
          start);
      });
      ScrollTrigger.refresh();
    };

    build();
    reduced.addEventListener('change', build);
    desktop.addEventListener('change', build);
    return () => {
      reduced.removeEventListener('change', build);
      desktop.removeEventListener('change', build);
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      mobileTweens.forEach(tween => { tween.scrollTrigger?.kill(); tween.kill(); });
      gsap.set(frames, { clearProps: 'transform,opacity' });
      gsap.set(letters, { clearProps: 'transform,opacity' });
      if (hint) gsap.set(hint, { clearProps: 'opacity,visibility' });
      frames.forEach(frame => { frame.removeAttribute('aria-hidden'); frame.removeAttribute('tabindex'); });
      stage.removeAttribute('data-motion-ready');
    };
  }, [entries, motion]);

  return <article className={styles.gallery} aria-label="Portfolio projects">
    <section className={styles.stage} ref={scene} aria-label="Portfolio image sequence">
      <div className={styles.stageHead}>
        <h1 aria-label="Portfolio">{'portfolio'.split('').map((letter, index) =>
          <span key={index} style={{'--letter': index} as CSSProperties} aria-hidden="true">{letter}</span>)}</h1>
        <p className={styles.stageHint}>Scroll to explore <span aria-hidden="true">↓</span></p>
      </div>
      <div className={styles.frames}>
        {entries.map((entry, index) => <ProjectCard key={entry.id} entry={entry} index={index} motion={motion}/>)}
      </div>
    </section>
    <section className={styles.directory} aria-label="All projects">
      <div className={styles.directoryHead}><h2>All projects<span>.</span></h2></div>
      <ol>{entries.map((entry, index) => <li key={entry.id}><Link href={entry.href}>
        <span className={styles.directoryNumber}>{String(index + 1).padStart(2, '0')}</span>
        <span className={styles.directoryTitle}>{entry.title}</span>
        <span className={styles.directoryService}>{entry.service}</span>
        <span className={styles.directoryArrow} aria-hidden="true">↗</span>
      </Link></li>)}</ol>
    </section>
  </article>;
}
