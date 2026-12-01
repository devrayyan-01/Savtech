'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const sections = ['Products', 'Work', 'Services', 'Studio'];

export default function HeaderNav() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('Home');
  const pathname = usePathname();
  const active = pathname === '/' ? section : pathname.startsWith('/products/') ? 'Products' : '';
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pathname !== '/') return;
    const anchors = sections.map(label => ({ label, element: document.getElementById(label.toLowerCase()) }));
    let frame = 0;
    function update() {
      frame = 0;
      const marker = Math.max(130, window.innerHeight * 0.28);
      let current = 'Home';
      for (const { label, element } of anchors) {
        if (element && element.getBoundingClientRect().top <= marker) current = label;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = 'Studio';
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
    <div id="primary-links" data-open={open}>{['Home', ...sections].map(label =>
      <Link key={label} href={label === 'Home' ? '/#main' : '/#' + label.toLowerCase()}
        aria-current={active === label ? 'location' : undefined}
        onClick={() => setOpen(false)}>{label}</Link>)}</div>
  </nav>;
}
