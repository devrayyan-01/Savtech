'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { products } from '../lib/catalog';
import styles from './PortfolioGallery.module.css';

const cards = [...products, ...products];

export default function PortfolioGallery() {
  const stage = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const advance = useRef<(steps: number) => void>(() => {});
  const userPaused = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const links = Array.from(node.querySelectorAll('a'));
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let pitch = 0;
    let dragging = false;
    let dragged = false;
    let startX = 0;
    let startY = 0;
    let origin = 0;
    let destination: number | null = null;
    let visible = false;
    let hover = false;
    function draw() {
      links.forEach((card, i) => {
        const u = gsap.utils.wrap(-cards.length / 2, cards.length / 2, i - position.current);
        const depth = u * u;
        const x = pitch * u * (1 + .029 * depth);
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px,0,0) perspective(760px) rotateY(${-u * 10}deg) scale(${1 + .038 * depth})`;
      });
    }
    function resize() {
      pitch = links[0].offsetWidth * 1.14;
      draw();
    }
    function tick(_: number, elapsed: number) {
      if (!visible || document.hidden || dragging) return;
      const dt = Math.min(elapsed, 50) / 1000;
      if (destination !== null) {
        position.current += (destination - position.current) * (1 - Math.exp(-13 * dt));
        if (Math.abs(destination - position.current) < .002 || preference.matches) {
          position.current = destination;
          destination = null;
        }
      } else {
        if (preference.matches || userPaused.current || hover || node!.matches(':focus-within')) return;
        position.current += dt * .20;
      }
      draw();
    }
    advance.current = steps => { destination = Math.round(destination ?? position.current) + steps; };
    const onFocus = (event: FocusEvent) => {
      const index = links.indexOf(event.target as HTMLAnchorElement);
      if (index >= 0 && !dragging) {
        destination = null;
        position.current = index;
        draw();
      }
    };
    const enter = (event: PointerEvent) => { hover = event.pointerType === 'mouse'; };
    const leave = () => { hover = false; };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      dragging = true;
      dragged = false;
      destination = null;
      origin = position.current;
      startX = event.clientX;
      startY = event.clientY;
    };
    const move = (event: PointerEvent) => {
      if (!dragging || !event.isPrimary) return;
      const dx = event.clientX - startX;
      if (!dragged && Math.abs(dx) <= Math.max(6, Math.abs(event.clientY - startY))) return;
      if (!dragged) node.setPointerCapture(event.pointerId);
      dragged = true;
      position.current = origin - dx / pitch;
      draw();
    };
    const end = () => { dragging = false; };
    const click = (event: MouseEvent) => {
      if (dragged && event.detail) { event.preventDefault(); event.stopPropagation(); }
      dragged = false;
    };
    node.dataset.ready = 'true';
    resize();
    const size = new ResizeObserver(resize);
    size.observe(node);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(node);
    node.addEventListener('focusin', onFocus);
    node.addEventListener('pointerenter', enter);
    node.addEventListener('pointerleave', leave);
    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    node.addEventListener('click', click, true);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      size.disconnect();
      observer.disconnect();
      node.removeEventListener('focusin', onFocus);
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointerleave', leave);
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      node.removeEventListener('click', click, true);
      delete node.dataset.ready;
    };
  }, []);

  return <section id="work" className="block" aria-labelledby="work-heading">
    <div className={`wrap ${styles.heading}`}><h2 id="work-heading">Selected work<span>.</span></h2>
      <div className={styles.controls}>
        <button className="round-control" aria-label="Previous project" onClick={() => advance.current(-1)}>←</button>
        <button className={`round-control ${styles.play}`} aria-label={paused ? 'Play portfolio' : 'Pause portfolio'} onClick={() => {
          userPaused.current = !userPaused.current; setPaused(userPaused.current);
        }}>{paused ? '▷' : 'Ⅱ'}</button>
        <button className="round-control" aria-label="Next project" onClick={() => advance.current(1)}>→</button>
      </div>
    </div>
    <div className={styles.stage} ref={stage}>
      {cards.map((product, index) => <Link key={index} href={'/products/' + product.slug}
        aria-hidden={index >= products.length || undefined} tabIndex={index >= products.length ? -1 : undefined}
        draggable={false} className={styles.card} data-product={product.slug}>
        <div className={styles.frame}><img src={product.image} alt="" draggable={false} loading="lazy" /></div>
        <span className={styles.caption}>{product.name}<span aria-hidden="true">↗</span></span>
      </Link>)}
    </div>
  </section>;
}
