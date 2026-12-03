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
  const book = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = book.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(min-width: 56rem) and (min-height: 41rem) and (prefers-reduced-motion: no-preference)', () => {
      const left = Array.from(root.querySelectorAll<HTMLElement>('[data-intro]'));
      const right = Array.from(root.querySelectorAll<HTMLElement>('[data-detail]'));
      const anchors = root.querySelectorAll<HTMLElement>('[data-stop]');
      const last = 2 * (chapters.length - 1);
      let stop = -1;
      root.dataset.split = '';

      function show(panels: HTMLElement[], index: number, previous: number, direction: number) {
        if (index === previous) return;
        const moveFocus = panels[previous]?.contains(document.activeElement);
        panels.forEach((panel, i) => {
          panel.getAnimations().forEach(animation => animation.cancel());
          const leaving = direction !== 0 && i === previous;
          panel.inert = i !== index;
          panel.hidden = i !== index && !leaving;
          if (leaving) {
            const exit = panel.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:`translateY(${-direction*24}px)`}],
              {duration:170,easing:'ease-in',fill:'forwards'});
            exit.onfinish = () => { if (panel.inert) panel.hidden = true; exit.cancel(); };
          }
        });
        const panel = panels[index];
        if (direction) panel.animate([
          {transform:`translateY(${direction * 38}px)`,opacity:0},
          {transform:'translateY(0)',opacity:1},
        ], {duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
        if (moveFocus) panel.focus({preventScroll:true});
      }

      function settle(progress: number) {
        const next = Math.round(progress * last);
        if (next === stop) return;
        const direction = stop < 0 || Math.abs(next - stop) > 1 ? 0 : Math.sign(next - stop);
        show(left, Math.floor(next/2), Math.floor(stop/2), direction);
        show(right, Math.ceil(next/2), stop < 0 ? -1 : Math.ceil(stop/2), direction);
        stop = next;
      }
      const trigger = ScrollTrigger.create({
        trigger:anchors[0], endTrigger:anchors[anchors.length-1],
        start:() => 'top ' + getComputedStyle(anchors[0]).scrollMarginTop,
        end:() => 'top ' + getComputedStyle(anchors[0]).scrollMarginTop,
        onRefresh:self => settle(self.progress), onUpdate:self => settle(self.progress),
      });
      settle(trigger.progress);
      const release = listenForSteps(root, direction => {
        const next = stop + direction;
        if (scrollY < trigger.start - 2 || scrollY > trigger.end + 2 || next < 0 || next > last) return false;
        window.scrollTo({top:trigger.start + (trigger.end - trigger.start) * next / last,behavior:'instant'});
        trigger.update();
        return true;
      });
      return () => {
        release();
        delete root.dataset.split;
        for (const panel of [...left,...right]) {
          panel.hidden = panel.inert = false;
          panel.getAnimations().forEach(animation => animation.cancel());
        }
      };
    }, root);
    return () => media.revert();
  }, []);

  return <div ref={book} className={s.book}>
    {chapters.map(({id},i) => <div key={id} id={id} data-stop="" className={s.anchor} style={{order:2*i}} />)}
    <div className={s.stage}>
      {chapters.map((chapter,i) => <section key={chapter.id} className={s.chapter} style={{order:2*i+1}} aria-label={chapter.label}>
        <div className={s.intro} data-intro="" tabIndex={-1}>
          <h2 id={chapter.id+'-title'}>{chapter.title}<span>.</span></h2>
          <p>{chapter.intro}</p>
          <nav aria-label="Agency information" className={s.index}>{chapters.map((item,k) =>
            <a key={item.id} href={'#'+item.id} aria-current={k===i?'location':undefined}>
              <span>0{k+1}</span>{item.label}<HoverIcon name="upRight" />
            </a>)}</nav>
        </div>
        <div className={s.detail} data-detail="" tabIndex={-1}>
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
        </div>
      </section>)}
    </div>
  </div>;
}
