'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useGalleryDrag } from './useGalleryDrag';
import { products as orbitProducts } from '../lib/catalog';
import styles from './ProductOrbit.module.css';

const quarter = Math.PI * 2 / orbitProducts.length;
const storageKey = 'savtech:selected-product';
gsap.registerPlugin(Flip);

function nearestIndex(rotation: number) {
  return ((-Math.round(rotation / quarter) % orbitProducts.length) + orbitProducts.length) % orbitProducts.length;
}

function nearestRotation(index: number, current: number) {
  const desired = -index * quarter;
  return desired + Math.round((current - desired) / (Math.PI * 2)) * Math.PI * 2;
}

export default function ProductOrbit() {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  useGalleryDrag(carouselRef);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const transitionRef = useRef<HTMLDivElement>(null);
  const transitionImageRef = useRef<HTMLImageElement>(null);
  const rotationRef = useRef({ value: 0 });
  const activeTweenRef = useRef<gsap.core.Tween | gsap.core.Timeline | null>(null);
  const gestureRef = useRef({ startX: 0, lastX: 0, lastTime: 0, velocity: 0, dragging: false, moved: false });
  const navigatingRef = useRef(false);
  const [selection, setSelection] = useState({ selected: 0, previous: -1 });
  const { selected, previous } = selection;
  const [paused, setPaused] = useState(false);

  const saveSelection = useCallback((index: number) => {
    setSelection(current => current.selected === index ? current : { selected: index, previous: current.selected });
    try { sessionStorage.setItem(storageKey, orbitProducts[index].slug); } catch { /* Storage may be disabled. */ }
  }, []);

  const renderOrbit = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const radiusX = Math.min(stage.clientWidth * .32, 465);
    const radiusY = Math.min(stage.clientHeight * .18, 115);
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const angle = index * quarter + rotationRef.current.value;
      const depth = (Math.cos(angle) + 1) / 2;
      const x = Math.sin(angle) * radiusX;
      const y = Math.cos(angle) * radiusY;
      const scale = .68 + depth * .32;
      const yaw = -Math.sin(angle) * 17;
      const pitch = (1 - depth) * 7;
      card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${scale}) rotateY(${yaw}deg) rotateX(${pitch}deg)`;
      card.style.zIndex = String(Math.round(depth * 20) + 1);
      card.style.opacity = String(.58 + depth * .42);
      card.style.setProperty('--depth', String(depth));
    });
  }, []);

  useEffect(() => {
    let restored = 0;
    try {
      const saved = sessionStorage.getItem(storageKey);
      restored = Math.max(0, orbitProducts.findIndex((product) => product.slug === saved));
    } catch { /* Storage may be disabled. */ }
    rotationRef.current.value = -restored * quarter;
    setSelection({ selected: restored, previous: -1 });
    renderOrbit();
    const observer = new ResizeObserver(renderOrbit);
    if (stageRef.current) observer.observe(stageRef.current);
    const mobile = carouselRef.current;
    const restoredCard = mobile?.children[restored] as HTMLElement | undefined;
    if (mobile && restoredCard && restored) {
      mobile.scrollTo({ left: restoredCard.offsetLeft - (mobile.clientWidth - restoredCard.clientWidth) / 2 });
    }
    return () => { observer.disconnect(); activeTweenRef.current?.kill(); };
  }, [renderOrbit]);

  const snapTo = useCallback((index: number, onComplete?: () => void) => {
    activeTweenRef.current?.kill();
    const target = nearestRotation(index, rotationRef.current.value);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      rotationRef.current.value = target;
      renderOrbit();
      saveSelection(index);
      onComplete?.();
      return;
    }
    activeTweenRef.current = gsap.to(rotationRef.current, {
      value: target,
      duration: .65,
      ease: 'power2.inOut',
      onUpdate: renderOrbit,
      onComplete: () => { saveSelection(index); onComplete?.(); },
    });
  }, [renderOrbit, saveSelection]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || paused) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .4; }, { threshold: .4 });
    observer.observe(stage);
    const motion = window.matchMedia('(min-width: 800px) and (prefers-reduced-motion: no-preference)');
    const timer = window.setInterval(() => {
      if (!visible || !motion.matches || document.hidden || navigatingRef.current ||
          gestureRef.current.dragging || stage.matches(':hover, :focus-within') || activeTweenRef.current?.isActive()) return;
      snapTo((nearestIndex(rotationRef.current.value) + 1) % orbitProducts.length);
    }, 4200);
    return () => { observer.disconnect(); window.clearInterval(timer); };
  }, [paused, snapTo]);

  const pushInto = useCallback((index: number, source: HTMLElement) => {
    const product = orbitProducts[index];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    saveSelection(index);
    if (reduced) { router.push(`/products/${product.slug}`); return; }
    const overlay = transitionRef.current;
    const image = transitionImageRef.current;
    if (!overlay || !image) { router.push(`/products/${product.slug}`); return; }
    image.src = product.image;
    image.alt = '';
    const thumbnail = source.querySelector('img') ?? source;
    const state = Flip.getState(thumbnail);
    const rect = thumbnail.getBoundingClientRect();
    const width = Math.min(window.innerWidth * .72, window.innerHeight * 1.05, 1050);
    const height = width * rect.height / rect.width;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    const cover = Math.max(window.innerWidth / width, window.innerHeight / height) * 1.15;
    gsap.set(overlay, { display: 'block', left, top, width, height });
    overlay.dataset.flipId = thumbnail.getAttribute('data-flip-id') ?? product.slug;
    const timeline = gsap.timeline({ onComplete: () => router.push(`/products/${product.slug}`) });
    activeTweenRef.current = timeline;
    timeline.add(Flip.from(state, { targets: overlay, scale: true, duration: .52, ease: 'power2.inOut' }))
      .to(overlay, { scale: cover, duration: .416, ease: 'power2.inOut' }, '+=.12');
  }, [router, saveSelection]);

  const activate = (event: ReactMouseEvent<HTMLAnchorElement>, index: number, mobile = false) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (navigatingRef.current || gestureRef.current.moved) return;
    navigatingRef.current = true;
    const source = event.currentTarget;
    if (mobile) pushInto(index, source);
    else snapTo(index, () => pushInto(index, source));
  };

  const pointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' && window.matchMedia('(max-width: 799px)').matches) return;
    if (navigatingRef.current || event.button !== 0 || !event.isPrimary) return;
    activeTweenRef.current?.kill();
    gestureRef.current = { startX: event.clientX, lastX: event.clientX, lastTime: event.timeStamp, velocity: 0, dragging: true, moved: false };
  };
  const pointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture.dragging) return;
    const dx = event.clientX - gesture.lastX;
    const elapsed = Math.max(8, event.timeStamp - gesture.lastTime);
    gesture.velocity = dx / elapsed;
    gesture.lastX = event.clientX;
    gesture.lastTime = event.timeStamp;
    if (!gesture.moved && Math.abs(event.clientX - gesture.startX) > 5) {
      gesture.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (gesture.moved) {
      rotationRef.current.value += dx * .006;
      renderOrbit();
    }
  };
  const pointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture.dragging) return;
    gesture.dragging = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (gesture.moved) {
      rotationRef.current.value += Math.max(-.55, Math.min(.55, gesture.velocity * .35));
      snapTo(nearestIndex(rotationRef.current.value));
      window.setTimeout(() => { gestureRef.current.moved = false; }, 0);
    }
  };
  const keyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (navigatingRef.current || gestureRef.current.dragging) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = (selected + (event.key === 'ArrowRight' ? 1 : orbitProducts.length - 1)) % orbitProducts.length;
    snapTo(next, () => cardRefs.current[next]?.focus());
  };
  const onMobileScroll = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
    let nearest = 0;
    let distance = Infinity;
    Array.from(carousel.children).forEach((child, index) => {
      const rect = child.getBoundingClientRect();
      const next = Math.abs(rect.left + rect.width / 2 - center);
      if (next < distance) { distance = next; nearest = index; }
    });
    if (nearest !== selected) saveSelection(nearest);
  };

  return (
    <div className={styles.productOrbit}>
      <div className={styles.heading}>
        <h2>Explore our<br /><em>products.</em></h2>
      </div>

      <div className={styles.desktop}>
        <div
          ref={stageRef}
          className={styles.stage}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerEnd}
          onPointerCancel={pointerEnd}
          onKeyDown={keyDown}
          aria-label="Product orbit. Use left and right arrow keys to rotate products."
        >
          <div className={styles.orbitLine} aria-hidden="true" />
          {orbitProducts.map((product, index) => (
            <a
              key={product.slug}
              ref={(element) => { cardRefs.current[index] = element; }}
              href={`/products/${product.slug}`}
              className={styles.orbitCard}
              draggable={false}
              onClick={(event) => activate(event, index)}
              aria-current={selected === index ? 'true' : undefined}
            >
              <img data-flip-id={'screen-' + product.slug} src={product.image} width="1586" height="992" alt="" draggable="false" />
              <span className={styles.cardBottom}><strong>{product.name}</strong><small>{product.category}</small></span>
            </a>
          ))}
        </div>
        <div className={styles.selectedInfo}>
          <div className={styles.captions} key={selected}>
            {previous >= 0 && <div className={styles.outgoing} aria-hidden="true"><h3>{orbitProducts[previous].name}</h3><p>{orbitProducts[previous].summary}</p></div>}
            <div className={styles.incoming}><h3>{orbitProducts[selected].name}</h3><p>{orbitProducts[selected].summary}</p></div>
          </div>
          <button type="button" className={styles.rotationControl} onClick={() => setPaused(!paused)}>{paused ? 'Resume rotation' : 'Pause rotation'}</button>
          <span className={styles.dragHint}>Drag to explore · Select to enter</span>
        </div>
      </div>

      <div ref={carouselRef} className={styles.mobile} onScroll={onMobileScroll} aria-label="Products, swipe to explore">
        {orbitProducts.map((product, index) => (
          <a key={product.slug} draggable={false} className={styles.mobileCard} href={`/products/${product.slug}`} onClick={(event) => activate(event, index, true)}>
            <img data-flip-id={'screen-' + product.slug} src={product.image} width="1586" height="992" alt="" draggable="false" />
            <strong>{product.name}</strong>
            <small>{product.category}</small>
            <p>{product.summary}</p>
          </a>
        ))}
      </div>

      <div ref={transitionRef} className={styles.transition} aria-hidden="true">
        <img ref={transitionImageRef} src={orbitProducts[0].image} alt="" />
      </div>
    </div>
  );
}
