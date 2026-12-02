'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { products } from '../lib/catalog';
import styles from './PortfolioGallery.module.css';

const cards = [...products, ...products];

export default function PortfolioGallery() {
  const stage = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const step = useRef<(direction: number) => void>(() => {});

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const links = Array.from(node.querySelectorAll('a'));
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let pitch = 0;
    let cardWidth = 0;
    let speed = 0;
    let dragging = false;
    let dragged = false;
    let startX = 0;
    let startY = 0;
    let origin = 0;
    let visible = false;
    let hover = false;
    let remaining = 0;
    let previousProgress = 0;
    let destination: number | null = null;
    const stopStep = () => {
      gsap.killTweensOf(position);
      destination = null;
    };
    step.current = direction => {
      speed = remaining = 0;
      destination = Math.round(destination ?? position.current) + direction;
      gsap.to(position, {current: destination, duration: preference.matches ? 0 : .28,
        ease: 'power2.inOut', overwrite: true, onUpdate: draw, onComplete: () => { destination = null; }});
    };
    const controlsFocused = () => node.closest('section')?.querySelector(':focus-visible');
    function draw() {
      links.forEach((card, i) => {
        const u = gsap.utils.wrap(-cards.length / 2, cards.length / 2, i - position.current);
        const depth = u * u;
        // Account for each neighbour's scaled width to keep the gutter constant along the arc.
        const curve = .052;
        const x = u * (pitch + curve * cardWidth * (depth / 3 + 1 / 6));
        const yaw = -30 * Math.tanh(u * .57);
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px,${depth * 2}px,0) perspective(${cardWidth * 2}px) rotateY(${yaw}deg) scale(${1 + curve * depth})`;
      });
    }
    function resize() {
      cardWidth = links[0].offsetWidth;
      pitch = cardWidth + parseFloat(getComputedStyle(node!).columnGap);
      draw();
    }
    function tick(_: number, elapsed: number) {
      if (!visible || document.hidden || dragging || destination !== null) return;
      if (preference.matches || controlsFocused()) { speed = remaining = 0; return; }
      const dt = Math.min(elapsed, 100) / 1000;
      speed = hover ? 0 : speed + (34 - speed) * (1 - Math.exp(-6 * dt));
      const advance = remaining * (1 - Math.exp(-15 * dt));
      remaining -= advance;
      if (!speed && Math.abs(advance) < .00001) return;
      position.current += speed * dt / pitch + advance;
      draw();
    }
    const onFocus = (event: FocusEvent) => {
      const index = links.indexOf(event.target as HTMLAnchorElement);
      if (index >= 0 && !dragging) {
        stopStep();
        position.current = index;
        draw();
      }
    };
    const key = (event: KeyboardEvent) => {
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      const index = links.indexOf(event.target as HTMLAnchorElement);
      if (!direction || index < 0) return;
      event.preventDefault();
      links[gsap.utils.wrap(0, products.length, index + direction)].focus({preventScroll:true});
    };
    const enter = (event: PointerEvent) => { hover = event.pointerType === 'mouse'; remaining = 0; };
    const leave = () => { hover = false; };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      dragging = true;
      stopStep();
      remaining = 0;
      dragged = false;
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
      node.dataset.dragging = 'true';
      position.current = origin - dx / pitch;
      draw();
    };
    const end = () => { dragging = false; delete node.dataset.dragging; };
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
    gsap.registerPlugin(ScrollTrigger);
    const passage = ScrollTrigger.create({
      trigger: node.parentElement, start: 'top bottom', end: 'bottom top',
      onRefresh: self => { previousProgress = self.progress; remaining = 0; },
      onUpdate: self => {
        const delta = self.progress - previousProgress;
        previousProgress = self.progress;
        if (dragging || hover || preference.matches || destination !== null || controlsFocused()) return;
        remaining += delta * (products.length - 1);
      },
    });
    node.addEventListener('focusin', onFocus);
    node.addEventListener('keydown', key);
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
      passage.kill();
      stopStep();
      step.current = () => {};
      size.disconnect();
      observer.disconnect();
      node.removeEventListener('focusin', onFocus);
      node.removeEventListener('keydown', key);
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

  return <section id="work" className="block" aria-labelledby="work-heading" data-reveal="gallery">
    <div className={'wrap ' + styles.heading}><h2 id="work-heading">Our Projects<span>.</span></h2>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous project" aria-controls="project-track" onClick={() => step.current(-1)}>←</button>
        <button type="button" aria-label="Next project" aria-controls="project-track" onClick={() => step.current(1)}>→</button>
      </div>
    </div>
    <div id="project-track" className={styles.stage} ref={stage}>
      {cards.map((product, index) => <Link key={index} href={'/products/' + product.slug}
        aria-hidden={index >= products.length || undefined} tabIndex={index >= products.length ? -1 : undefined}
        draggable={false} className={styles.card} data-product={product.slug}>
        <div className={styles.frame}><img src={product.image} alt="" draggable={false} loading="lazy" /></div>
        <span className={styles.caption}>{product.name}<span aria-hidden="true">↗</span></span>
      </Link>)}
    </div>
  </section>;
}
