'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '../lib/catalog';
import { portfolioEntries } from '../lib/portfolio';
import { watchHomepageMotion, watchHomepageScene } from './homepage-motion';
import s from './ServiceReveal.module.css';

const sequenceNumber = (n: number) => String(n).padStart(2, '0');
const workByService: Record<string, string> = {
  'Web Development': 'web-work-study',
  'Mobile Apps': 'mobile-work-study',
  'E-commerce': 'commerce-work-study',
  'Branding & Growth Marketing': 'brand-work-study',
  'Custom Software': 'erp',
  'UI/UX Design': 'ux-work-study',
  'AI & Automation': 'vision',
  'Cloud & DevOps': 'cloud-work-study',
};
const featuredWork = services.map(service => {
  const entry = portfolioEntries.find(item => item.id === workByService[service.name]);
  if (!entry) throw new Error(`Missing featured work for ${service.name}`);
  return entry;
});

export default function ServiceReveal() {
  const section = useRef<HTMLElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const serviceList = useRef<HTMLDListElement>(null);
  const viewSwitch = useRef<HTMLButtonElement>(null);
  const restoreScene = useRef(false);
  const [browseList, setBrowseList] = useState(false);

  useLayoutEffect(() => {
    const root = section.current, track = lane.current, list = serviceList.current;
    if (!root || !track || !list) return;
    if (browseList) {
      ScrollTrigger.refresh();
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
      list.querySelector('a')?.focus({ preventScroll: true });
      return watchHomepageMotion(enabled => {
        root.toggleAttribute('data-can-return', enabled);
        return () => root.removeAttribute('data-can-return');
      });
    }
    gsap.registerPlugin(ScrollTrigger);
    return watchHomepageScene(root, () => {
      list.inert = true;
      root.dataset.animated = '';
      const cards = gsap.utils.toArray<HTMLElement>('[data-service-card]', root);
      let travel = 0;
      let previousProgress = 0;
      let previousTime = performance.now();
      let recovery: gsap.core.Tween | undefined;

      function measure() {
        travel = innerWidth + track!.scrollWidth;
        root!.style.setProperty('--travel', `${travel}px`);
      }
      function render(self: ScrollTrigger) {
        const progress = self.progress;
        track!.style.transform = `translate3d(${innerWidth - travel * progress}px,0,0)`;
        root!.style.setProperty('--word-fill', `${Math.min(100, Math.max(0, (progress - .015) / .19 * 100))}%`);
        root!.style.setProperty('--word-lift', `${Math.max(0, (progress - .88) / .12) * -12}svh`);
        const now = performance.now();
        const elapsed = Math.max(16, now - previousTime);
        const speed = Math.abs(progress - previousProgress) * travel / elapsed * 1000;
        previousProgress = progress;
        previousTime = now;
        if (speed > 60) {
          const scale = Math.max(.68, 1 - speed / 5400);
          recovery?.kill();
          gsap.set(cards, { scale });
          recovery = gsap.to(cards, { scale: 1, duration: .52, ease: 'power2.out', overwrite: true });
        }
      }
      measure();
      const passage = ScrollTrigger.create({
        trigger: root,
        start: () => `top ${getComputedStyle(root).scrollMarginTop}`,
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onRefresh: self => { measure(); render(self); },
        onUpdate: render,
      });
      if (restoreScene.current) {
        restoreScene.current = false;
        root.scrollIntoView({ block: 'start', behavior: 'instant' });
        viewSwitch.current?.focus({ preventScroll: true });
        ScrollTrigger.refresh();
      }
      return () => {
        passage.kill();
        recovery?.kill();
        list.inert = false;
        delete root.dataset.animated;
        root.style.removeProperty('--travel');
        root.style.removeProperty('--word-fill');
        root.style.removeProperty('--word-lift');
        track.style.removeProperty('transform');
        gsap.set(cards, { clearProps: 'scale' });
      };
    });
  }, [browseList]);

  return <section id="services" ref={section} className={s.section} data-directory-open={browseList || undefined} aria-labelledby="services-title">
    <div className={s.stage}>
      <header className={s.heading}>
        <h2 id="services-title">Services<span>.</span></h2>
        <div className={s.headingActions}>
          <button ref={viewSwitch} type="button" className={`action action-primary ${s.browse}`} aria-controls="service-directory" aria-expanded={browseList} onClick={() => {
            restoreScene.current = browseList;
            setBrowseList(!browseList);
          }}>{browseList ? 'Back to animation' : 'Browse all services'}</button>
        </div>
      </header>
      <div className={s.scene} data-service-scene="">
        <div className={s.word} aria-hidden="true"><span>services</span><span>services</span></div>
        <div ref={lane} className={s.lane} data-service-lane="">
          {services.map((service, index) => <div className={s.cardSlot} key={service.name}>
            <article className={s.card} data-service-card="">
              <p className={s.rule}><i aria-hidden="true" /> SERVICE NO. {sequenceNumber(index + 1)}</p>
              <h3><a href={featuredWork[index].href} aria-label={`${service.name}: view ${featuredWork[index].title}`}>{service.name}</a></h3>
              <p className={s.cardCopy}>{service.description}</p>
              <span className={s.cardFoot} aria-hidden="true">{featuredWork[index].title} <span>↗</span></span>
            </article>
          </div>)}
        </div>
      </div>
    </div>
    <dl id="service-directory" ref={serviceList} className={s.list}>{services.map((service, index) => <div key={service.name}>
      <dt><a href={featuredWork[index].href} aria-label={`${service.name}: view ${featuredWork[index].title}`}>{service.name}</a></dt>
      <dd>{service.description}<span className={s.projectName}>{featuredWork[index].title}</span>
        <img className={s.projectImage} src={`/assets/walls/${featuredWork[index].image.split('/').pop()}`} alt="" loading="lazy" decoding="async" width="120" height="90" />
      </dd>
    </div>)}</dl>
  </section>;
}
