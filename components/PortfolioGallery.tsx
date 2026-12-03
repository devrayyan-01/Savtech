'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { products } from '../lib/catalog';
import HoverIcon from './HoverIcon';
import styles from './PortfolioGallery.module.css';

const cards = [...products, ...products];
const beats = [
  { title: 'Keep work moving.', detail: 'Plan the task, submit a version, and review it in Trivio.' },
  { title: 'Answer in context.', detail: 'Carry a visitor conversation into the Sav Live team inbox.' },
  { title: 'See the whole operation.', detail: 'Follow purchasing, stock, and accounts in Sav Tech ERP.' },
  { title: 'Catch the moment.', detail: 'Review the frame behind an on-device detection event.' },
] as const;

export default function PortfolioGallery() {
  const story = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const step = useRef<(direction: number) => void>(() => {});

  useEffect(() => {
    const section = story.current;
    const node = stage.current;
    if (!section || !node) return;
    const links = Array.from(node.querySelectorAll('a'));
    const storyBeats = Array.from(section.querySelectorAll<HTMLElement>('[data-story-beat]'));
    const signalDots = Array.from(section.querySelectorAll<HTMLElement>('[data-signal-dot]'));
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let pitch = 0;
    let cardWidth = 0;
    let dragging = false;
    let dragged = false;
    let startX = 0;
    let startY = 0;
    let origin = 0;
    let destination: number | null = null;

    const setBeat = (index: number) => {
      const selected = gsap.utils.wrap(0, products.length, index);
      section.dataset.activeProduct = products[selected].slug;
      storyBeats.forEach((beat, i) => { beat.dataset.active = String(i === selected); });
      section.style.setProperty('--story-progress', String((selected + 1) / products.length));
    };
    const stopStep = () => {
      gsap.killTweensOf(position);
      destination = null;
    };
    const controlsFocused = () => node.querySelector('a:focus-visible');
    function draw() {
      links.forEach((card, i) => {
        const u = gsap.utils.wrap(-cards.length / 2, cards.length / 2, i - position.current);
        const depth = u * u;
        const curve = .052;
        const x = u * (pitch + curve * cardWidth * (depth / 3 + 1 / 6));
        const yaw = -30 * Math.tanh(u * .57);
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px,${depth * 2}px,0) perspective(${cardWidth * 2}px) rotateY(${yaw}deg) scale(${1 + curve * depth})`;
        card.style.zIndex = String(cards.length - Math.round(Math.abs(u)));
      });
    }
    function resize() {
      cardWidth = links[0].offsetWidth;
      pitch = cardWidth * .72;
      draw();
    }
    step.current = direction => {
      destination = gsap.utils.wrap(0, products.length, Math.round(destination ?? position.current) + direction);
      gsap.to(position, {
        current: destination, duration: preference.matches ? 0 : .28,
        ease: 'power2.inOut', overwrite: true,
        onUpdate: () => { draw(); setBeat(Math.round(position.current)); },
        onComplete: () => { destination = null; },
      });
    };
    const onFocus = (event: FocusEvent) => {
      const index = links.indexOf(event.target as HTMLAnchorElement);
      if (index >= 0 && !dragging) {
        stopStep();
        position.current = index;
        draw();
        setBeat(index % products.length);
      }
    };
    const key = (event: KeyboardEvent) => {
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      const index = links.indexOf(event.target as HTMLAnchorElement);
      if (!direction || index < 0) return;
      event.preventDefault();
      links[gsap.utils.wrap(0, products.length, index + direction)].focus({ preventScroll: true });
    };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      dragging = true;
      stopStep();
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
      setBeat(Math.round(position.current));
    };
    const end = () => { dragging = false; delete node.dataset.dragging; };
    const click = (event: MouseEvent) => {
      if (dragged && event.detail) { event.preventDefault(); event.stopPropagation(); }
      dragged = false;
    };

    section.dataset.ready = 'true';
    node.dataset.ready = 'true';
    setBeat(0);
    resize();
    const size = new ResizeObserver(resize);
    size.observe(node);
    gsap.registerPlugin(ScrollTrigger);
    const syncScroll = (progress: number) => {
      const assemble = Math.min(1, progress / .08);
      signalDots.forEach((dot, i) => {
        const angle = (i - 1) * Math.PI / 2;
        dot.style.transform = `translate(${Math.cos(angle) * 44 * (1 - assemble)}px, ${Math.sin(angle) * 44 * (1 - assemble)}px)`;
      });
      if (dragging || preference.matches || destination !== null || controlsFocused()) return;
      const chapter = Math.max(0, (progress - .08) / .92) * products.length;
      const index = Math.min(products.length - 1, Math.floor(chapter));
      const transition = Math.max(0, Math.min(1, ((chapter - index) - .72) / .28));
      const eased = transition * transition * (3 - 2 * transition);
      position.current = index + (index === products.length - 1 ? 0 : eased);
      setBeat(Math.round(position.current));
      draw();
    };
    const passage = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom',
      onUpdate: self => syncScroll(self.progress),
      onRefresh: self => syncScroll(self.progress),
    });
    node.addEventListener('focusin', onFocus);
    node.addEventListener('keydown', key);
    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    node.addEventListener('click', click, true);
    return () => {
      passage.kill();
      stopStep();
      step.current = () => {};
      size.disconnect();
      node.removeEventListener('focusin', onFocus);
      node.removeEventListener('keydown', key);
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      node.removeEventListener('click', click, true);
      delete node.dataset.ready;
      delete section.dataset.ready;
      delete section.dataset.activeProduct;
    };
  }, []);

  return <section id="work" ref={story} className={'block ' + styles.story} aria-labelledby="work-heading" data-reveal="gallery">
    <div className={styles.storyFrame} data-story-frame>
      <div className={'wrap ' + styles.heading}>
        <h2 id="work-heading">Our Projects<span>.</span></h2>
        <div className={styles.controls}>
          <button type="button" aria-label="Previous project" aria-controls="project-track" onClick={() => step.current(-1)}><HoverIcon name="left" /></button>
          <button type="button" aria-label="Next project" aria-controls="project-track" onClick={() => step.current(1)}><HoverIcon name="right" /></button>
        </div>
      </div>
      <div className={'wrap ' + styles.narrative}>
        <div className={styles.signal} aria-hidden="true">{products.map(product => <i key={product.slug} data-signal-dot />)}</div>
        <div className={styles.beats}>
          {products.map((product, index) => <div key={product.slug} className={styles.beat} data-story-beat>
            <p className={styles.eyebrow}>0{index + 1} / 04 · {product.name}</p>
            <h3>{beats[index].title}</h3>
            <p className={styles.detail}>{beats[index].detail}</p>
          </div>)}
        </div>
      </div>
      <div id="project-track" className={styles.stage} ref={stage}>
        {cards.map((product, index) => <Link key={index} href={'/products/' + product.slug}
          aria-hidden={index >= products.length || undefined} tabIndex={index >= products.length ? -1 : undefined}
          draggable={false} className={styles.card} data-product={product.slug}>
          <div className={styles.frame}><img src={product.image} alt="" draggable={false} loading="lazy" /></div>
          <span className={styles.caption}>{product.name}<span aria-hidden="true"><HoverIcon name="upRight" /></span></span>
        </Link>)}
      </div>
      <div className={'wrap ' + styles.progress} aria-hidden="true"><span /></div>
    </div>
  </section>;
}
