'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { products } from '../lib/catalog';
import HoverIcon from './HoverIcon';
import ProductScreen from './ProductScreen';
import styles from './PortfolioGallery.module.css';

const beats = [
  { title: 'Keep work moving.', detail: 'Plan the task, submit a version, and review it in Trivio.' },
  { title: 'Answer in context.', detail: 'Carry a visitor conversation into the Sav Live team inbox.' },
  { title: 'See the whole operation.', detail: 'Follow purchasing, stock, and accounts in Sav Tech ERP.' },
  { title: 'Catch the moment.', detail: 'Review the frame behind an on-device detection event.' },
] as const;

export default function PortfolioGallery() {
  const story = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const step = useRef<(direction: number) => void>(() => {});

  useEffect(() => {
    const section = story.current;
    const stage = scene.current;
    if (!section || !stage) return;
    const chapters = Array.from(stage.querySelectorAll<HTMLElement>('[data-product]'));
    const links = chapters.map(chapter => chapter.querySelector('a')!);
    const revealLabel = stage.querySelector<HTMLElement>('[data-reveal-label]')!;
    const revealNumber = stage.querySelector<HTMLElement>('[data-reveal-number]')!;
    const preference = matchMedia('(prefers-reduced-motion: reduce), (max-height: 34rem), (max-width: 50rem) and (max-height: 40rem)');
    const positions = [0, .25, .5, .75];
    let transition: gsap.core.Tween | undefined;
    let lastWheel = -Infinity;
    let active = -1;
    let passage: ScrollTrigger | undefined;
    let entry: ScrollTrigger | undefined;
    let opening: gsap.core.Timeline | undefined;
    const intro = { reveal: 0 };
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let pendingFocus = -1;

    function select(index: number) {
      if (active === index) return;
      active = index;
      section!.dataset.activeProduct = products[index].slug;
      section!.style.setProperty('--story-progress', String((index + 1) / products.length));
      chapters.forEach((chapter, i) => {
        chapter.dataset.active = String(i === index);
        chapter.setAttribute('aria-hidden', String(!preference.matches && i !== index));
        links[i].tabIndex = preference.matches || i === index ? 0 : -1;
      });
      if (pendingFocus === index) {
        links[index].focus({ preventScroll: true });
        pendingFocus = -1;
      }
    }
    function render(progress: number) {
      const position = Math.min(products.length - 1, Math.max(0, progress * products.length));
      const from = Math.min(products.length - 1, Math.floor(position));
      const to = Math.min(products.length - 1, from + 1);
      const phase = position - from;
      const smooth = (value: number) => {
        const x = Math.max(0, Math.min(1, value));
        return x * x * (3 - 2 * x);
      };
      const chosen = Math.min(products.length - 1, from + (phase >= .5 ? 1 : 0));
      const chapterOpacity = from === to ? 1 : phase < .5
        ? 1 - smooth((phase - .14) / .18)
        : smooth((phase - .68) / .18);
      const visibility = chapterOpacity * (chosen === 0 ? intro.reveal : 1);
      select(chosen);
      stage!.dataset.revealing = String(visibility < .05);
      links[chosen].tabIndex = visibility < .05 ? -1 : 0;
      const destination = phase === 0 ? chosen : passage?.direction === -1 ? from : to;
      const displayed = chosen === 0 && intro.reveal < 1 ? 0 : destination;
      revealLabel.textContent = products[displayed].name;
      revealNumber.textContent = `0${displayed + 1} / 0${products.length}`;
      stage!.style.setProperty('--chapter-opacity', String(visibility));
      stage!.style.setProperty('--reveal-focus', String(1 - smooth(visibility / .42)));
      stage!.style.setProperty('--screen-reveal', `${visibility * 100}%`);
    }
    function scrollToIndex(index: number) {
      if (preference.matches) {
        const target = gsap.utils.wrap(0, products.length, index);
        select(target);
        chapters[target].scrollIntoView({ block: 'center' });
        return;
      }
      const target = gsap.utils.wrap(0, products.length, index);
      const top = section!.getBoundingClientRect().top + scrollY;
      const travel = section!.offsetHeight - innerHeight;
      transition?.kill();
      transition = gsap.to(window, {
        scrollTo: { y: top + travel * positions[target], autoKill: true },
        duration: .84, ease: 'power1.inOut',
      });
    }
    function onWheel(event: WheelEvent) {
      if (preference.matches || dragging || event.ctrlKey || !event.cancelable ||
          !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const bounds = section!.getBoundingClientRect();
      if (bounds.top > 1 || bounds.bottom < innerHeight - 1) return;
      const now = performance.now();
      if (intro.reveal < 1 && active === 0 && event.deltaY > 0) {
        event.preventDefault();
        lastWheel = now;
        opening?.play();
        return;
      }
      const tail = now - lastWheel < 160;
      const next = active + Math.sign(event.deltaY);
      if (!tail && !transition?.isActive() && (next < 0 || next >= products.length)) return;
      event.preventDefault();
      lastWheel = now;
      if (!tail && !transition?.isActive()) scrollToIndex(next);
    }
    step.current = direction => {
      const focused = chapters.findIndex(chapter => chapter.contains(document.activeElement));
      const nearest = preference.matches
        ? chapters.map((chapter, i) => ({ i, distance: Math.abs(chapter.getBoundingClientRect().top + chapter.offsetHeight / 2 - innerHeight / 2) }))
          .sort((a, b) => a.distance - b.distance)[0].i
        : Math.max(0, active);
      scrollToIndex((focused >= 0 ? focused : nearest) + direction);
    };
    function onKey(event: KeyboardEvent) {
      if (!links.includes(event.target as HTMLAnchorElement)) return;
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      const index = gsap.utils.wrap(0, products.length, active + direction);
      pendingFocus = index;
      scrollToIndex(index);
    }
    function onDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || preference.matches) return;
      transition?.kill();
      dragging = true;
      moved = false;
      startX = event.clientX;
      startY = scrollY;
    }
    function onMove(event: PointerEvent) {
      if (!dragging || !event.isPrimary) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < 7) return;
      if (!moved) stage!.setPointerCapture(event.pointerId);
      moved = true;
      stage!.dataset.dragging = 'true';
      window.scrollTo({ top: startY - dx * (section!.offsetHeight - innerHeight) / Math.max(stage!.offsetWidth, 1), behavior: 'instant' });
    }
    function onUp() { dragging = false; delete stage!.dataset.dragging; }
    function onClick(event: MouseEvent) {
      if (moved && event.detail) { event.preventDefault(); event.stopPropagation(); }
      moved = false;
    }
    function setup() {
      transition?.kill();
      entry?.kill();
      opening?.kill();
      intro.reveal = 0;
      lastWheel = -Infinity;
      passage?.kill();
      active = -1;
      select(0);
      if (preference.matches) {
        stage!.style.removeProperty('--chapter-opacity');
        stage!.style.removeProperty('--reveal-focus');
        stage!.style.removeProperty('--screen-reveal');
        delete stage!.dataset.revealing;
        return;
      }
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
      passage = ScrollTrigger.create({
        trigger: section, start: 'top top', end: 'bottom bottom',
        onUpdate: self => render(self.progress),
        onRefresh: self => render(self.progress),
      });
      opening = gsap.timeline({ paused: true, onUpdate: () => render(passage!.progress) })
        .to(intro, { reveal: 1, duration: .55, ease: 'power1.inOut' }, .38);
      entry = ScrollTrigger.create({
        trigger: section, start: 'top 20%', end: 'bottom top',
        onEnter: () => opening!.play(),
        onLeaveBack: () => { opening!.pause(0); render(0); },
      });
      if (passage.progress >= positions[1]) opening.progress(1);
      else if (entry.isActive) opening.play();
      render(passage.progress);
    }
    section.dataset.ready = 'true';
    setup();
    preference.addEventListener('change', setup);
    section.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('keydown', onKey);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    stage.addEventListener('click', onClick, true);
    return () => {
      transition?.kill();
      entry?.kill();
      opening?.kill();
      section.removeEventListener('wheel', onWheel);
      passage?.kill();
      step.current = () => {};
      preference.removeEventListener('change', setup);
      stage.removeEventListener('keydown', onKey);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('click', onClick, true);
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
      <div id="project-track" className={styles.scene} ref={scene}>
        <div className={styles.reveal} data-reveal aria-hidden="true">
          <span className={styles.revealNumber} data-reveal-number>01 / 04</span>
          <p className={styles.revealLabel} data-reveal-label>Trivio</p>
          <span className={styles.revealLine} />
        </div>
        {products.map((product, index) => <article key={product.slug} className={styles.chapter} data-product={product.slug} data-active={index === 0}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>0{index + 1} / 04 · {product.name}</p>
            <h3>{beats[index].title}</h3>
            <p className={styles.detail}>{beats[index].detail}</p>
            <Link href={'/products/' + product.slug} className={styles.open}>Explore {product.name} <HoverIcon name="upRight" /></Link>
          </div>
          <div className={styles.previewSlot} style={{ '--screen-ratio': product.imageWidth / product.imageHeight } as CSSProperties}>
            <Link className={styles.screen} data-summary={'dashboardData' in product || undefined}
              href={'/products/' + product.slug} aria-hidden="true" tabIndex={-1} draggable={false}>
              <ProductScreen product={product} alt="" draggable={false} loading="lazy" />
            </Link>
          </div>
        </article>)}
      </div>
      <div className={'wrap ' + styles.progress} aria-hidden="true"><span /></div>
    </div>
  </section>;
}
