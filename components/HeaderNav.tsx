'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSelectedLayoutSegments } from 'next/navigation';
import { startTransition, useEffect, useLayoutEffect, useOptimistic, useRef, useState, type ReactNode } from 'react';
import { preload } from 'react-dom';
import { coverSizes, portfolioImageSources, type CoverSource } from '../lib/portfolio-images';
import HoverIcon from './HoverIcon';

const sections = ['Portfolio', 'Services', 'Agency', 'Pricing', 'Contact Us'];

const sectionId = (label: string) => label === 'Contact Us' ? 'contact' : label.toLowerCase();

export default function SiteNavigation({brand, portfolio, firstCovers, children}: {
  brand: ReactNode; portfolio: ReactNode; firstCovers: CoverSource[]; children: ReactNode;
}) {
  const segments = useSelectedLayoutSegments();
  const router = useRouter();
  const isGallery = segments.length === 1 && segments[0] === 'portfolio';
  const [showGallery, selectGallery] = useOptimistic(isGallery);

  if (segments.length === 0 || isGallery) {
    for (const cover of firstCovers) {
      preload(cover.image, {as: 'image', imageSrcSet: portfolioImageSources(cover), imageSizes: coverSizes, fetchPriority:'high'});
    }
  }

  function openPortfolio() {
    startTransition(() => {
      selectGallery(true);
      router.push('/portfolio');
    });
    window.scrollTo({top: 0, behavior:'instant'});
  }

  return <>
    <header className="site-header"><div className="top">
      {brand}<HeaderNav openPortfolio={openPortfolio}/>
      <div className="header-actions">
        <button className="contact" data-contact aria-label="Get in touch">Get in touch</button>
      </div>
    </div></header>
    {showGallery ? portfolio : children}
  </>;
}

function HeaderNav({ openPortfolio }: {openPortfolio: () => void}) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('Home');
  const [destination, setDestination] = useState<{from: string; label: string} | null>(null);
  const pathname = usePathname();
  const routeLabel = pathname === '/' ? section : pathname.startsWith('/portfolio') || pathname.startsWith('/products/') ? 'Portfolio' : pathname.startsWith('/services-preview') ? 'Services' : '';
  const active = destination?.from === pathname ? destination.label : routeLabel;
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

  useLayoutEffect(() => {
    setDestination(null);
    if (pathname !== '/') return;
    const anchors = sections.filter(label => label !== 'Portfolio').map(label => ({ label, element: document.getElementById(sectionId(label)) }));
    let starts: number[] = [];
    let bottom = Infinity;
    let frame = 0;
    const gallery = document.getElementById('work');
    let pendingHash = location.hash;
    function land() {
      if (!pendingHash) return;
      const target = document.getElementById(pendingHash.slice(1));
      pendingHash = '';
      target?.scrollIntoView({ block: 'start', behavior: 'instant' });
      measure();
      const selected = anchors.find(({element}) => element === target);
      if (selected) setSection(selected.label);
    }
    const ready = new MutationObserver(() => {
      if (gallery?.dataset.ready) {
        ready.disconnect();
        land();
      }
    });
    if (gallery && !gallery.dataset.ready) ready.observe(gallery, {attributes:true, attributeFilter:['data-ready']});
    else land();
    function measure() {
      starts = anchors.map(({element}) => element ? element.getBoundingClientRect().top + scrollY : Infinity);
      bottom = document.documentElement.scrollHeight - innerHeight;
      schedule();
    }
    function update() {
      frame = 0;
      if (pendingHash && location.hash === pendingHash) return;
      const marker = scrollY + Math.max(130, innerHeight * 0.28);
      let current = 'Home';
      starts.forEach((start, index) => { if (start <= marker) current = anchors[index].label; });
      if (scrollY >= bottom - 2) current = 'Contact Us';
      setSection(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const sizes = new ResizeObserver(measure);
    const main = document.querySelector('main');
    if (main) {
      sizes.observe(main);
      for (const child of main.children) sizes.observe(child);
    }
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      ready.disconnect();
      sizes.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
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
    <div id="primary-links" ref={links} data-open={open}><span className="nav-pill" aria-hidden="true" />{['Home', ...sections].map(label => {
      const href = label === 'Portfolio' ? '/portfolio' : label === 'Home' ? '/#main' : '/#' + sectionId(label);
      const current = active === label ? 'location' : undefined;
      const select = () => { setOpen(false); setSection(label); };
      if (pathname === '/' && label !== 'Portfolio') {
        return <a key={label} href={href} aria-current={current} onClick={select}>{label}</a>;
      }
      return <Link key={label} href={href} prefetch={true} aria-current={current} onNavigate={event => {
        select();
        if (label === 'Portfolio') {
          event.preventDefault();
          setDestination({from: pathname, label});
          openPortfolio();
          return;
        }
        if (href.split('#')[0] !== pathname) setDestination({from: pathname, label});
      }}>{label}</Link>;
    })}</div>
  </nav>;
}
