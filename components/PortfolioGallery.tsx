'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { listenForSteps } from './scroll-step-gestures';
import { portfolioEntries } from '../lib/portfolio';
import { products } from '../lib/catalog';
import { portfolioImageSources } from '../lib/portfolio-images';
import { ThemedPicture } from './ProductScreen';
import HoverIcon from './HoverIcon';
import { setHomepageMotion, watchHomepageMotion } from './homepage-motion';
import OrbitMark from './OrbitMark';
import { DashboardMoment } from './DashboardMoment';
import styles from './PortfolioGallery.module.css';

const productEntries = portfolioEntries.filter(entry => entry.kind === 'Product');
const screenRatios = new Map<string, number>(products.map(product => [product.slug, product.imageWidth / product.imageHeight]));
const count = productEntries.length;
const number = (index: number) => String(index + 1).padStart(2, '0');
const total = String(count).padStart(2, '0');

export default function PortfolioGallery() {
  const story = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const motionButton = useRef<HTMLButtonElement>(null);
  const step = useRef<(direction: number) => void>(() => {});

  const [approaching, setApproaching] = useState(false);
  useEffect(() => {
    const section = story.current;
    if (!section) return;
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setApproaching(true);
      visibility.disconnect();
    }, {rootMargin:'160px'});
    visibility.observe(section);
    return () => visibility.disconnect();
  }, []);

  useLayoutEffect(() => {
    const section = story.current;
    const stage = scene.current;
    if (!section || !stage || !count) return;
    const chapters = Array.from(stage.querySelectorAll<HTMLElement>('[data-product]'));
    const links = chapters.map(chapter => chapter.querySelector<HTMLAnchorElement>('a')!);
    const counter = section.querySelector<HTMLElement>('[data-portfolio-counter] strong')!;
    const toggle = motionButton.current!;
    let motionEnabled = false;
    let passage: ScrollTrigger | undefined;
    let transition: gsap.core.Tween | undefined;
    let active = -1;
    let pendingFocus = -1;
    let targetIndex = 0;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startIndex = 0;
    let dragTop = 0;
    let dragTravel = 0;
    const visibleChapters = chapters.map(() => true);
    const pictures = chapters.map(chapter => chapter.querySelector('picture img') as HTMLImageElement);
    const previews = chapters.map(chapter => chapter.querySelector<HTMLElement>('[data-dashboard-surface]')!);
    const inView = new Set<Element>();
    let centered = -1;
    let pendingMoment = -1;
    let settleTimer: ReturnType<typeof setTimeout>;
    let disposed = false;

    function syncMoment() {
      const ready = centered >= 0 && !dragging && !document.hidden &&
        inView.has(previews[centered]) && pictures[centered].complete && pictures[centered].naturalWidth > 0;
      const next = ready ? centered : -1;
      if (next === pendingMoment) return;
      clearTimeout(settleTimer);
      pendingMoment = next;
      if (next < 0) return;
      const chapter = chapters[next];
      if (!motionEnabled) {
        chapter.dataset.momentState = 'complete';
        return;
      }
      if (chapter.dataset.momentState) return;
      // Let the orbit (including native scrolling and drag snapping) come to rest first.
      settleTimer = setTimeout(() => {
        chapter.dataset.momentState = 'playing';
        const animations = previews[next].getAnimations({ subtree: true });
        void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
          if (!disposed) chapter.dataset.momentState = 'complete';
        });
      }, 120);
    }

    const momentVisibility = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.intersectionRatio >= .75) inView.add(entry.target);
        else inView.delete(entry.target);
      });
      syncMoment();
    }, { threshold: [.75] });
    previews.forEach(preview => momentVisibility.observe(preview));
    pictures.forEach(picture => picture.addEventListener('load', syncMoment));
    document.addEventListener('visibilitychange', syncMoment);

    function select(index: number) {
      if (active === index) return;
      active = index;
      section!.dataset.activeProduct = productEntries[index].id;
      section!.style.setProperty('--story-progress', String((index + 1) / count));
      counter.textContent = number(index);
      chapters.forEach((chapter, i) => {
        const selected = i === index;
        chapter.dataset.active = String(selected);
        chapter.setAttribute('aria-hidden', String(!selected));
        links[i].tabIndex = selected ? 0 : -1;
      });
      if (pendingFocus === index) {
        links[index].focus({ preventScroll: true });
        pendingFocus = -1;
      }
    }

    function render(progress: number) {
      const position = Math.max(0, Math.min(count - 1, progress * (count - 1)));
      const nearest = Math.round(position);
      select(nearest);
      centered = Math.abs(nearest - position) < .003 ? nearest : -1;
      syncMoment();
      chapters.forEach((chapter, index) => {
        const distance = index - position;
        const magnitude = Math.abs(distance);
        if (magnitude >= 1 / .68) {
          if (visibleChapters[index]) {
            chapter.style.setProperty('--orbit-opacity', '0');
            visibleChapters[index] = false;
          }
          return;
        }
        visibleChapters[index] = true;
        const angle = distance * 1.08;
        const x = Math.sin(angle) * 32;
        const y = distance * -10;
        const z = (Math.cos(angle) - 1) * 340 - magnitude * 38;
        const turn = Math.sin(angle) * -27;
        const scale = Math.max(.54, 1 - magnitude * .12);
        const opacity = Math.max(0, 1 - magnitude * .68);
        chapter.style.setProperty('--orbit-x', `${x}vw`);
        chapter.style.setProperty('--orbit-y', `${y}vh`);
        chapter.style.setProperty('--orbit-z', `${z}px`);
        chapter.style.setProperty('--orbit-turn', `${turn}deg`);
        chapter.style.setProperty('--orbit-scale', String(scale));
        chapter.style.setProperty('--orbit-opacity', String(opacity));
        chapter.style.setProperty('--orbit-order', String(100 - Math.round(magnitude * 10)));
      });
    }

    function scrollToIndex(index: number) {
      const target = Math.max(0, Math.min(count - 1, index));
      targetIndex = target;
      if (!motionEnabled) {
        render(target / Math.max(1, count - 1));
        return;
      }
      const top = section!.getBoundingClientRect().top + scrollY;
      const travel = section!.offsetHeight - innerHeight;
      transition?.kill();
      transition = gsap.to(window, {
        scrollTo: { y: top + travel * target / Math.max(1, count - 1), autoKill: true },
        duration: .8,
        ease: 'power2.inOut',
      });
    }

    step.current = direction => scrollToIndex((transition?.isActive() ? targetIndex : active) + direction);
    function onGesture(direction: number) {
      if (!motionEnabled || (dragging && moved)) return false;
      const bounds = section!.getBoundingClientRect();
      if (bounds.top > 1 || bounds.bottom < innerHeight - 1) return false;
      const next = (transition?.isActive() ? targetIndex : active) + direction;
      if (next < 0 || next >= count) return false;
      scrollToIndex(next);
      return true;
    }
    function onDown(event: PointerEvent) {
      if (!motionEnabled || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
      transition?.kill();
      dragging = true;
      syncMoment();
      moved = false;
      startX = event.clientX;
      startY = scrollY;
      startIndex = active;
      dragTop = section!.getBoundingClientRect().top + startY;
      dragTravel = Math.max(0, section!.offsetHeight - innerHeight);
    }
    function onMove(event: PointerEvent) {
      if (!dragging || !event.isPrimary) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < 8) return;
      if (!moved) stage!.setPointerCapture(event.pointerId);
      moved = true;
      stage!.dataset.dragging = 'true';
      const ratio = dragTravel / Math.max(stage!.offsetWidth * 3, 1);
      if (!ratio) return;
      const requested = startY - dx * ratio;
      const top = Math.min(Math.max(requested, Math.min(startY, dragTop)), Math.max(startY, dragTop + dragTravel));
      const excess = (top - requested) / ratio;
      stage!.style.setProperty('--drag-edge', `${18 * Math.tanh(excess / 70)}px`);
      window.scrollTo({top, behavior: 'instant'});
    }
    function onUp(event: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      syncMoment();
      delete stage!.dataset.dragging;
      stage!.style.removeProperty('--drag-edge');
      if (moved) {
        const dx = event.clientX - startX;
        scrollToIndex(Math.abs(dx) > 35 ? startIndex - Math.sign(dx) : active);
      }
    }
    function onClick(event: MouseEvent) {
      if (moved && event.detail) { event.preventDefault(); event.stopPropagation(); }
      moved = false;
    }
    function onKey(event: KeyboardEvent) {
      if (!links.includes(event.target as HTMLAnchorElement)) return;
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      pendingFocus = Math.max(0, Math.min(count - 1, active + direction));
      scrollToIndex(pendingFocus);
    }
    function setup() {
      clearTimeout(settleTimer);
      pendingMoment = -1;
      transition?.kill();
      passage?.kill();
      section!.dataset.motion = motionEnabled ? 'on' : 'off';
      toggle.textContent = motionEnabled ? 'Disable homepage motion' : 'Enable homepage motion';
      if (!motionEnabled) {
        render(Math.max(0, active) / Math.max(1, count - 1));
        return;
      }
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
      passage = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        snap: {snapTo: value => dragging ? value : Math.round(value * (count - 1)) / (count - 1),
          delay:.18, duration:{min:.15,max:.4}, ease:'power2.out', inertia:false},
        onUpdate: self => render(self.progress),
        onRefresh: self => render(self.progress),
      });
      render(passage.progress);
    }
    function toggleMotion() {
      const index = Math.max(0, active);
      setHomepageMotion(!motionEnabled);
      ScrollTrigger.refresh();
      const sectionTop = section!.getBoundingClientRect().top + scrollY;
      const travel = motionEnabled ? section!.offsetHeight - innerHeight : 0;
      window.scrollTo({top: sectionTop + travel * index / Math.max(1, count - 1), behavior:'instant'});
      render(index / Math.max(1, count - 1));
    }

    section.dataset.ready = 'true';
    const releaseMotion = watchHomepageMotion(enabled => { motionEnabled = enabled; setup(); });
    toggle.addEventListener('click', toggleMotion);
    const releaseGestures = listenForSteps(section, onGesture);
    stage.addEventListener('keydown', onKey);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    stage.addEventListener('click', onClick, true);
    return () => {
      disposed = true;
      clearTimeout(settleTimer);
      momentVisibility.disconnect();
      pictures.forEach(picture => picture.removeEventListener('load', syncMoment));
      document.removeEventListener('visibilitychange', syncMoment);
      transition?.kill();
      passage?.kill();
      releaseMotion();
      toggle.removeEventListener('click', toggleMotion);
      releaseGestures();
      stage.removeEventListener('keydown', onKey);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('click', onClick, true);
      step.current = () => {};
      delete section.dataset.ready;
      delete section.dataset.motion;
      delete section.dataset.activeProduct;
    };
  }, []);

  return <section id="work" ref={story} className={'block ' + styles.story} aria-labelledby="work-heading" style={{ '--portfolio-count': count } as CSSProperties}>
    <div className={styles.storyFrame} data-story-frame>
      <div className={'wrap ' + styles.heading}>
        <div>
          <h2 id="work-heading">Our Products<span>.</span></h2>
        </div>
        <div className={styles.navigation}>
          <span className={styles.counter} data-portfolio-counter aria-live="polite" aria-atomic="true"><strong>01</strong> / {total}</span>
          <div className={styles.controls}>
            <button className="action action-primary" type="button" aria-label="Previous product" aria-controls="project-track" onClick={() => step.current(-1)}><HoverIcon name="left" /></button>
            <button className="action action-primary" type="button" aria-label="Next product" aria-controls="project-track" onClick={() => step.current(1)}><HoverIcon name="right" /></button>
          </div>
        </div>
      </div>
      <div id="project-track" className={styles.scene} ref={scene}>
        <OrbitMark />
        {productEntries.map((entry, index) => <article key={entry.id} className={styles.chapter} data-product={entry.id} data-service={entry.service} data-active={index === 0}
          style={{ '--orbit-order': 100 - index * 10 } as CSSProperties}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}><strong>{number(index)}</strong> / {total} <span>·</span> {entry.service}</p>
            <h3>{entry.title}</h3>
            <p className={styles.detail}>{entry.description}</p>
            <Link href={entry.href} className={`action action-primary ${styles.open}`}>Explore product</Link>
          </div>
          <div className={styles.previewSlot}>
            <div className={styles.glassFrame} data-dashboard-surface>
              <div className={styles.frameTop}><span className={styles.frameDots}><i /><i /><i /></span><span>{entry.kind}</span><span>{entry.service}</span></div>
              <ThemedPicture image={entry.image} alt={entry.alt} srcSet={approaching ? portfolioImageSources(entry) : `/assets/walls/${entry.image.split('/').pop()} 480w`}
                sizes="(max-width: 800px) 85vw, min(42vw, 42rem)" loading="lazy" draggable={false} />
              <div className={styles.momentViewport} aria-hidden="true">
                <div className={styles.momentBounds} data-moment-bounds style={{ '--screen-ratio': screenRatios.get(entry.id) } as CSSProperties}>
                  <DashboardMoment product={entry.id} />
                </div>
              </div>
            </div>
          </div>
        </article>)}
      </div>
      <div className={'wrap ' + styles.footer}>
        <div className={styles.progress} aria-hidden="true"><span /></div>
        <button ref={motionButton} className={styles.motionToggle} type="button" aria-controls="work services agency-information">Enable homepage motion</button>
        <Link href="/portfolio" className={`action action-primary ${styles.allWork}`}>Explore more</Link>
      </div>
    </div>
  </section>;
}
