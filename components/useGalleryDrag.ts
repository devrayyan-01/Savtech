'use client';

import { useEffect, type RefObject } from 'react';

export function useGalleryDrag(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const rail = ref.current;
    if (!rail) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let start: { id: number; x: number; y: number; scroll: number } | null = null;
    let dragged = false;
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      dragged = false;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, scroll: rail!.scrollLeft };
      rail!.scrollTo({ left: start.scroll, behavior: 'instant' });
    }
    function move(e: PointerEvent) {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!dragged) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
        if (Math.abs(dx) <= Math.abs(dy)) { start = null; return; }
        dragged = true;
        rail!.dataset.held = 'true';
        rail!.setPointerCapture(e.pointerId);
      }
      const desired = start.scroll - dx;
      const bounded = Math.min(rail!.scrollWidth - rail!.clientWidth, Math.max(0, desired));
      rail!.scrollLeft = bounded;
      const excess = bounded - desired;
      const pull = reduced.matches ? 0 : 36 * Math.tanh(excess / 110);
      rail!.style.setProperty('--pull', pull + 'px');
    }
    function end(e: PointerEvent) {
      if (!start || start.id !== e.pointerId) return;
      start = null;
      if (!dragged) return;
      if (rail!.hasPointerCapture(e.pointerId)) rail!.releasePointerCapture(e.pointerId);
      // Re-enable native snapping only after the pointer has released the cards.
      delete rail!.dataset.held;
      rail!.style.removeProperty('--pull');
    }
    function click(e: MouseEvent) {
      if (dragged && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); dragged = false; }
    }
    rail.addEventListener('pointerdown', down);
    rail.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    rail.addEventListener('lostpointercapture', end);
    rail.addEventListener('click', click, true);
    return () => {
      rail.removeEventListener('pointerdown', down);
      rail.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      rail.removeEventListener('lostpointercapture', end);
      rail.removeEventListener('click', click, true);
    };
  }, [ref]);
}
