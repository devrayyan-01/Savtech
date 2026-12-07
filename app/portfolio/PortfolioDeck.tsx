'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { portfolioImageSources, type PortfolioEntry } from '../../lib/portfolio';
import { listenForSteps } from '../../components/scroll-step-gestures';
import HoverIcon from '../../components/HoverIcon';
import PreviewWall from './PreviewWall';
import styles from './portfolio.module.css';

const coverSizes = '(max-width: 46rem) 85vw, min(66vw, 88rem)';

function Cover({ entry }: { entry: PortfolioEntry }) {
  const thumbnail = '/assets/walls/' + entry.image.split('/').pop();
  return <span className={styles.art}>
    <img src={thumbnail} alt="" aria-hidden="true" draggable={false}/>
    <img src={entry.image} srcSet={portfolioImageSources(entry)} sizes={coverSizes}
      alt={entry.alt} decoding="async" fetchPriority="high" draggable={false}/>
  </span>;
}

export default function PortfolioDeck({ entries }: { entries: PortfolioEntry[] }) {
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<{ from: number; direction: number } | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const selected = useRef(0);
  const dragged = useRef(false);
  const count = entries.length;
  const wrap = (i: number) => (i + count) % count;
  const entry = entries[index];
  const flip = useCallback((direction: number, loop = true) => {
    if (count < 2) return false;
    const from = selected.current;
    const dest = from + direction;
    if (!loop && (dest < 0 || dest >= count)) return false;
    const next = (dest + count) % count;
    selected.current = next;
    setIndex(next);
    setTurn(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : { from, direction });
    return true;
  }, [count]);

  useEffect(() => {
    if (!turn) return;
    // Only the decorative outgoing face depends on the animation.
    const timeout = window.setTimeout(() => setTurn(null), 390);
    return () => window.clearTimeout(timeout);
  }, [turn]);

  useEffect(() => {
    if (count < 2) return;
    const network = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
    if (network?.saveData || /2g/.test(network?.effectiveType ?? '')) return;
    const neighbors = new Set([(index + 1) % count, (index + count - 1) % count]);
    for (const neighbor of neighbors) {
      const cover = new Image();
      const upcoming = entries[neighbor];
      cover.fetchPriority = 'low';
      cover.sizes = coverSizes;
      cover.srcset = portfolioImageSources(upcoming);
      cover.src = upcoming.image;
      void cover.decode().catch(() => {});
    }
  }, [entries, index, count]);

  const flipRef = useRef(flip);
  useEffect(() => { flipRef.current = flip; }, [flip]);
  useEffect(() => {
    const previews = scene.current;
    const main = previews?.closest('main');
    const header = document.querySelector<HTMLElement>('.site-header');
    if (!previews || !main || !header) return;
    // Claim a horizontal drag so native scroll inertia cannot consume the next tap.
    function claimSwipe(event: TouchEvent) {
      if (!start.current || !event.cancelable || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - start.current.x);
      if (dx > 8 && dx > Math.abs(touch.clientY - start.current.y)) event.preventDefault();
    }
    previews.addEventListener('touchmove', claimSwipe, { passive: false });
    const measure = () => main.style.setProperty('--portfolio-header-height', header.offsetHeight + 'px');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    const stop = listenForSteps(main, direction => {
      // Below the gallery, native scrolling brings the full composition back into view.
      if (main.getBoundingClientRect().top < header.offsetHeight - 2) return false;
      return flipRef.current(direction, false);
    });
    return () => {
      previews.removeEventListener('touchmove', claimSwipe);
      observer.disconnect();
      stop();
    };
  }, []);

  const ordinal = (n: number) => String(n + 1).padStart(2, '0');
  return <article className={styles.gallery} aria-label="Portfolio gallery"
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      if (!event.repeat) flip(event.key === 'ArrowRight' ? 1 : -1);
    }}>
    <div className={styles.scene} ref={scene} tabIndex={0} role="group" aria-label="Project previews"
      data-project={entry.id} data-direction={turn?.direction}
      onPointerDown={event => {
        if (event.button !== 0 || !event.isPrimary) return;
        start.current = { x: event.clientX, y: event.clientY };
        dragged.current = false;
        const target = event.target instanceof Element ? event.target.closest('a') : null;
        (target ?? event.currentTarget).setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        if (start.current && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 8) dragged.current = true;
      }}
      onPointerCancel={() => { start.current = null; dragged.current = true; }}
      onPointerUp={event => {
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        const dx = event.clientX - origin.x;
        if (Math.abs(dx) >= 30 && Math.abs(dx) > Math.abs(event.clientY - origin.y)) flip(dx < 0 ? 1 : -1);
      }}>
      {count > 1 && (turn && turn.from !== index ? [turn.from, index] : [index]).map(position =>
        <div className={styles.walls} key={position} data-incoming={position === index || undefined}>
          <PreviewWall entry={entries[wrap(position - 1)]} side="left" label={ordinal(position)}/>
          <PreviewWall entry={entries[wrap(position + 1)]} side="right" label={entries[position].title}/>
        </div>
      )}
      <div className={styles.sheet}>
        <Link className={styles.face} href={entry.href} aria-label={`Open ${entry.title}`} draggable={false}
          onClick={event => {
            if (event.detail > 0 && dragged.current) event.preventDefault();
          }}>
          <span key={entry.id} className={styles.cardFaces}>
            {turn && <span className={styles.departing} aria-hidden="true"><Cover entry={entries[turn.from]}/></span>}
            <span className={styles.arriving}><Cover entry={entry}/></span>
          </span>
        </Link>
      </div>
    </div>
    <div className={styles.caption}>
      <div aria-live="polite" aria-atomic="true">
        <p className={styles.category}>{entry.service}</p>
        <h2 className={count > 1 ? styles.compactTitle : undefined}>{entry.title}</h2>
      </div>
      {count > 1 && <div className={styles.controls}>
        <button type="button" className="action action-primary" aria-label="Previous project" onClick={() => flip(-1)}><HoverIcon name="left"/></button>
        <button type="button" className="action action-primary" aria-label="Next project" onClick={() => flip(1)}><HoverIcon name="right"/></button>
      </div>}
    </div>
    <noscript><ul>{entries.map(item => <li key={item.id}><a href={item.href}>{item.title}</a></li>)}</ul></noscript>
  </article>;
}
