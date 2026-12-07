'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';

type Region = { node: HTMLElement; vertical: boolean };
type Drag = { id: number; pointer: number; offset: number; ratio: number };

export default function ScrollHandles() {
  const pathname = usePathname();
  const [region, setRegion] = useState<Region | null>(null);
  const [, redraw] = useState(0);
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    setRegion(null);
    drag.current = null;
    const root = document.documentElement;
    root.classList.add('edge-scroll');
    let frame = 0, sequence = 0;
    let visible = false;
    const refresh = () => {
      if (!visible) return;
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; redraw(n => n + 1); });
    };
    function inspect(event: PointerEvent | FocusEvent) {
      if (drag.current || !(event.target instanceof Element) || event.target.closest('.scroll-handle')) return;
      const keyboard = event instanceof FocusEvent;
      let next: Region | null = null;
      let element = event.target instanceof HTMLElement ? event.target : event.target.parentElement;
      while (element) {
        const page = element === document.scrollingElement;
        const rect = page ? { right: innerWidth, bottom: innerHeight } : element.getBoundingClientRect();
        // Page content receives pointer moves on every grain swipe. Only inspect
        // overflow styles when a scrollable edge is actually within reach.
        const nearRight = keyboard || Math.abs(rect.right - event.clientX) <= 14;
        const nearBottom = keyboard || Math.abs(rect.bottom - event.clientY) <= 14;
        if (nearRight && element.scrollHeight > element.clientHeight + 1 &&
            (page || /auto|scroll/.test(getComputedStyle(element).overflowY))) {
          next = { node: element, vertical: true }; break;
        }
        if (nearBottom && element.scrollWidth > element.clientWidth + 1 &&
            (page || /auto|scroll/.test(getComputedStyle(element).overflowX))) {
          next = { node: element, vertical: false }; break;
        }
        if (element.matches('dialog[open]')) break;
        element = element.parentElement;
      }
      if (next && !next.node.id) {
        let id: string;
        do { id = 'savtech-scroll-' + (++sequence); } while (document.getElementById(id));
        next.node.id = id;
      }
      visible = Boolean(next);
      setRegion(previous => previous?.node === next?.node && previous?.vertical === next?.vertical ? previous : next);
    }
    const hide = () => { if (!drag.current) { visible = false; setRegion(null); } };
    document.addEventListener('pointermove', inspect, { passive: true });
    document.addEventListener('focusin', inspect);
    document.addEventListener('pointerleave', hide);
    document.addEventListener('scroll', refresh, true);
    window.addEventListener('resize', refresh);
    window.addEventListener('blur', hide);
    return () => {
      root.classList.remove('edge-scroll');
      document.removeEventListener('pointermove', inspect);
      document.removeEventListener('focusin', inspect);
      document.removeEventListener('pointerleave', hide);
      document.removeEventListener('scroll', refresh, true);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('blur', hide);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  if (!region || !region.node.isConnected) return null;
  const { node, vertical } = region;
  const page = node === document.scrollingElement;
  const rect = page ? { left: 0, top: 0, right: innerWidth, bottom: innerHeight } : node.getBoundingClientRect();
  const view = vertical ? node.clientHeight : node.clientWidth;
  const max = (vertical ? node.scrollHeight : node.scrollWidth) - view;
  if (max <= 0) return null;
  const offset = vertical ? node.scrollTop : node.scrollLeft;
  const length = Math.min(160, view - 8), travel = view - length - 8;
  const start = 4 + Math.max(0, Math.min(1, offset / max)) * travel;
  const dialog = node.closest<HTMLElement>('dialog[open]');
  const origin = dialog?.getBoundingClientRect();
  const left = (vertical ? rect.right - 9 : rect.left + start) - (origin?.left ?? 0) + (dialog?.scrollLeft ?? 0);
  const top = (vertical ? rect.top + start : rect.bottom - 9) - (origin?.top ?? 0) + (dialog?.scrollTop ?? 0);
  const scroll = (value: number) => { if (vertical) node.scrollTop = value; else node.scrollLeft = value; };
  return createPortal(<button type="button" className="scroll-handle" role="scrollbar"
    aria-label={vertical ? 'Scroll vertically' : 'Scroll horizontally'} aria-controls={node.id}
    aria-orientation={vertical ? 'vertical' : 'horizontal'} aria-valuemin={0} aria-valuemax={max}
    aria-valuenow={Math.round(Math.max(0, Math.min(max, offset)))}
    style={{ position: dialog ? 'absolute' : 'fixed', left, top, width: vertical ? 5 : length, height: vertical ? length : 5 }}
    onPointerDown={event => {
      if (event.button !== 0 || !travel) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { id: event.pointerId, pointer: vertical ? event.clientY : event.clientX, offset, ratio: max / travel };
    }}
    onPointerMove={event => {
      const current = drag.current;
      if (current?.id === event.pointerId) scroll(current.offset + ((vertical ? event.clientY : event.clientX) - current.pointer) * current.ratio);
    }}
    onLostPointerCapture={event => {
      drag.current = null;
      if (!event.currentTarget.matches(':hover,:focus-visible')) setRegion(null);
    }}
    onKeyDown={event => {
      const positions: Record<string, number> = { Home: 0, End: max, PageUp: offset - view, PageDown: offset + view,
        ArrowUp: offset - 40, ArrowDown: offset + 40, ArrowLeft: offset - 40, ArrowRight: offset + 40 };
      if (Object.hasOwn(positions, event.key)) { event.preventDefault(); scroll(positions[event.key]); }
    }} />, dialog ?? document.body);
}
