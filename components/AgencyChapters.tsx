'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { listenForSteps } from './scroll-step-gestures';
import HoverIcon from './HoverIcon';
import s from './AgencyChapters.module.css';

const chapters = [
  {id:'agency', label:'Agency', title:'Meet Savtech', intro:'We design and build digital products, AI systems and software for everyday business operations.',
    detail:'Start with the work.', copy:'Tell us what your team is trying to change. Our project planner will help you outline a brief you can edit and share.'},
  {id:'pricing', label:'Pricing', title:'A quote for your project', intro:'A new storefront, a mobile app and an integration each take different work. We price your project around its scope.',
    detail:'What shapes your quote.', copy:'Three things help us estimate the work.'},
  {id:'contact', label:'Contact us', title:'Talk to Savtech', intro:'Tell us what you’re working on and where you could use a hand.',
    detail:'Send your inquiry.', copy:'Share your project brief and the email address where we can reach you.'},
] as const;

export default function AgencyChapters() {
  const book = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = book.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const motion = '(prefers-reduced-motion: no-preference)';
    media.add(`${motion} and (min-width: 48rem) and (min-height: 35rem), ${motion} and (max-width: 47.99rem) and (min-height: 46rem)`, () => {
      const tracks = Array.from(root.querySelectorAll<HTMLElement>('[data-track]'));
      const panels = tracks.map(track => Array.from(track.children) as HTMLElement[]);
      const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('nav a'));
      const anchors = root.querySelectorAll<HTMLElement>('[data-stop]');
      const last = 2 * (chapters.length - 1);
      let settled = 0, target = -1;
      let slide: gsap.core.Tween | undefined;
      root.dataset.split = '';

      function select(side: number, index: number) {
        const moveFocus = panels[side].some((panel, i) => i !== index && panel.contains(document.activeElement));
        panels[side].forEach((panel, i) => { panel.inert = i !== index; });
        if (side === 0) links.forEach((link, i) => {
          if (i === index) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
        if (moveFocus) panels[side][index].focus({preventScroll:true});
      }
      function position(stop: number, side: number) {
        return side === 0 ? Math.floor(stop / 2) : Math.ceil(stop / 2);
      }
      function advance() {
        if (slide || settled === target) return;
        const next = settled + Math.sign(target - settled);
        const side = position(settled,0) === position(next,0) ? 1 : 0;
        const index = position(next,side);
        select(side,index);
        slide = gsap.to(tracks[side], {
          yPercent:-100 * index, duration:.58, ease:'power2.inOut',
          onComplete:() => { settled = next; slide = undefined; advance(); },
        });
      }
      function sync(progress: number) {
        const next = Math.round(progress * last);
        if (next === target) return;
        const jump = target < 0 || Math.abs(next - target) > 1;
        target = next;
        if (!jump) { advance(); return; }
        slide?.kill();
        slide = undefined;
        settled = next;
        tracks.forEach((track,side) => {
          const index = position(next,side);
          select(side,index);
          gsap.set(track,{yPercent:-100 * index});
        });
      }
      const trigger = ScrollTrigger.create({
        trigger:anchors[0], endTrigger:anchors[anchors.length-1],
        start:() => 'top ' + getComputedStyle(anchors[0]).scrollMarginTop,
        end:() => 'top ' + getComputedStyle(anchors[0]).scrollMarginTop,
        onRefresh:self => sync(self.progress), onUpdate:self => sync(self.progress),
      });
      sync(trigger.progress);
      const release = listenForSteps(root, direction => {
        const next = target + direction;
        if (scrollY < trigger.start - 2 || scrollY > trigger.end + 2 || next < 0 || next > last) return false;
        window.scrollTo({top:trigger.start + (trigger.end - trigger.start) * next / last,behavior:'instant'});
        trigger.update();
        return true;
      });
      return () => {
        release();
        slide?.kill();
        tracks.forEach(track => track.style.removeProperty('transform'));
        delete root.dataset.split;
        panels.flat().forEach(panel => { panel.inert = false; });
      };
    },root);
    return () => media.revert();
  }, []);

  return <section ref={book} className={s.book} aria-label="Agency, pricing and contact">
    {chapters.map(({id},i) => <div key={id} id={id} data-stop="" className={s.anchor} style={{order:3*i}} />)}
    <div className={s.stage}>
      <div className={s.leftWindow}><div data-track="left" className={s.track}>
        {chapters.map((chapter,i) => <div key={chapter.id} className={s.intro} data-intro="" tabIndex={-1} style={{order:3*i+1}}>
          <h2 id={chapter.id+'-title'}>{chapter.title}<span>.</span></h2>
          <p>{chapter.intro}</p>
        </div>)}
      </div></div>
      <nav aria-label="Agency information" className={s.index}>{chapters.map((item,k) =>
        <a key={item.id} href={'#'+item.id}><span>0{k+1}</span>{item.label}<HoverIcon name="upRight" /></a>
      )}</nav>
      <div className={s.rightWindow}><div data-track="right" className={s.track}>
        {chapters.map((chapter,i) => <div key={chapter.id} className={s.detail} data-detail="" tabIndex={-1} style={{order:3*i+2}}>
          <div className={s.top}><span>0{i+1}</span><small>{chapter.label}</small></div>
          <h3>{chapter.detail}</h3><p>{chapter.copy}</p>
          {chapter.id==='pricing' && <ul>
            <li>The features, design work and integrations you need</li>
            <li>The assets, content and systems you already have</li>
            <li>Your launch date and first-release priorities</li>
          </ul>}
          <div className="agency-actions">
            {chapter.id!=='contact' && <button className="action action-primary" data-plan>{i===0?'Plan a project':'Build my quote brief'} <HoverIcon name="upRight" /></button>}
            {chapter.id!=='pricing' && <button className={'action '+(i===0?'action-secondary':'action-primary')} data-contact>{i===0?'Contact the agency':'Send an inquiry'} <HoverIcon name="upRight" /></button>}
          </div>
        </div>)}
      </div></div>
    </div>
  </section>;
}
