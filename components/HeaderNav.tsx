'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HoverIcon from './HoverIcon';

const sections = ['Portfolio', 'Services', 'Agency', 'Pricing', 'Contact Us'];

const sectionId = (label: string) => label === 'Portfolio' ? 'work' : label === 'Contact Us' ? 'contact' : label.toLowerCase();

export default function HeaderNav() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('Home');
  const pathname = usePathname();
  const active = pathname === '/' ? section : pathname.startsWith('/portfolio') || pathname.startsWith('/products/') ? 'Portfolio' : pathname.startsWith('/services-preview') ? 'Services' : '';
  const nav = useRef<HTMLElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const list = links.current;
    if (!list) return;
    const place = () => {
      const target = list.querySelector<HTMLAnchorElement>('a[aria-current]');
      if (!target || !target.offsetWidth) {
        delete list.dataset.pill;
        return;
      }
      list.style.setProperty('--pill-x', target.offsetLeft + 'px');
      list.style.setProperty('--pill-y', target.offsetTop + 'px');
      list.style.setProperty('--pill-width', target.offsetWidth + 'px');
      list.style.setProperty('--pill-height', target.offsetHeight + 'px');
      list.dataset.pill = 'active';
    };
    const observer = new ResizeObserver(place);
    observer.observe(list);
    for (const link of list.querySelectorAll('a')) observer.observe(link);
    place();
    return () => observer.disconnect();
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
    <button className="nav-trigger" ref={trigger} aria-expanded={open} aria-controls="primary-links" onClick={()=>setOpen(!open)}>Menu <span className="menu-glyph" aria-hidden="true"><HoverIcon name="chevronDown" /><HoverIcon name="close" /></span></button>
    <div id="primary-links" ref={links} data-open={open}><span className="nav-pill" aria-hidden="true" />{['Home', ...sections].map(label =>
      <Link key={label} href={label === 'Portfolio' ? '/portfolio' : label === 'Home' ? '/#main' : '/#' + sectionId(label)}
        aria-current={active === label ? 'location' : undefined}
        onNavigate={() => { setOpen(false); setSection(label); }}>{label}</Link>)}</div>
  </nav>;
}
