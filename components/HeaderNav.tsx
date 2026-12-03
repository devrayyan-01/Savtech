'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const sections = ['Work', 'Services', 'Agency', 'Pricing', 'Contact Us'];

const sectionId = (label: string) => label === 'Contact Us' ? 'contact' : label.toLowerCase();

export default function HeaderNav() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('Home');
  const pathname = usePathname();
  const active = pathname === '/' ? section : pathname.startsWith('/products/') ? 'Work' : pathname.startsWith('/services-preview') ? 'Services' : '';
  const nav = useRef<HTMLElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const list = links.current;
    if (!list) return;
    let hovered: HTMLAnchorElement | null = null;
    const place = () => {
      const focused = list.querySelector<HTMLAnchorElement>('a:focus-visible');
      const target = hovered ?? focused ?? list.querySelector<HTMLAnchorElement>('a[aria-current]');
      if (!target || !target.offsetWidth) {
        delete list.dataset.pill;
        return;
      }
      list.style.setProperty('--pill-x', target.offsetLeft + 'px');
      list.style.setProperty('--pill-y', target.offsetTop + 'px');
      list.style.setProperty('--pill-width', target.offsetWidth + 'px');
      list.style.setProperty('--pill-height', target.offsetHeight + 'px');
      list.dataset.pill = hovered || focused ? 'preview' : 'active';
      for (const link of list.querySelectorAll('a')) link.toggleAttribute('data-lit', link === target);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      hovered = (e.target as Element).closest('a');
      place();
    };
    const leave = () => { hovered = null; place(); };
    const focusOut = () => queueMicrotask(place);
    const observer = new ResizeObserver(place);
    for (const link of list.querySelectorAll('a')) observer.observe(link);
    place();
    list.addEventListener('pointerover',over);
    list.addEventListener('pointerleave',leave);
    list.addEventListener('focusin',place);
    list.addEventListener('focusout',focusOut);
    return () => {
      observer.disconnect();
      list.removeEventListener('pointerover',over);
      list.removeEventListener('pointerleave',leave);
      list.removeEventListener('focusin',place);
      list.removeEventListener('focusout',focusOut);
    };
  }, [active, open]);

  useEffect(() => {
    if (pathname !== '/') return;
    const anchors = sections.map(label => ({ label, element: document.getElementById(sectionId(label)) }));
    let frame = 0;
    function update() {
      frame = 0;
      const marker = Math.max(130, window.innerHeight * 0.28);
      let current = 'Home';
      for (const { label, element } of anchors) {
        if (element && element.getBoundingClientRect().top <= marker) current = label;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = 'Contact Us';
      setSection(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return <nav ref={nav} aria-label="Main" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <button className="nav-trigger" ref={trigger} aria-expanded={open} aria-controls="primary-links" onClick={()=>setOpen(!open)}>Menu <span className="menu-glyph" aria-hidden="true"><i>⌄</i><i>×</i></span></button>
    <div id="primary-links" ref={links} data-open={open}><span className="nav-pill" aria-hidden="true" />{['Home', ...sections].map(label =>
      <Link key={label} href={label === 'Home' ? '/#main' : '/#' + sectionId(label)}
        aria-current={active === label ? 'location' : undefined}
        onClick={() => setOpen(false)}>{label}</Link>)}</div>
  </nav>;
}
