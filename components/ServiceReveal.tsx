'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '../lib/catalog';
import { portfolioEntries } from '../lib/portfolio';
import { watchHomepageScene } from './homepage-motion';
import { listenForSteps } from './scroll-step-gestures';
import s from './ServiceReveal.module.css';

const sequenceNumber = (n: number) => String(n).padStart(2, '0');
const workByService: Record<string, { id: string; label: string }> = {
  'Web Development': { id: 'web-work-study', label: 'See the Studio Website' },
  'Mobile Apps': { id: 'mobile-work-study', label: 'See the Mobile Booking screens' },
  'E-commerce': { id: 'commerce-work-study', label: 'See the Object Store storefront' },
  'Branding & Growth Marketing': { id: 'brand-work-study', label: 'See the Morrow packaging' },
  'Custom Software': { id: 'erp', label: 'See Sav Tech ERP' },
  'UI/UX Design': { id: 'ux-work-study', label: 'See the Appointment Journey' },
  'AI & Automation': { id: 'vision', label: 'See the Object Detection System' },
  'Cloud & DevOps': { id: 'cloud-work-study', label: 'See the Release Pipeline' },
};
const featuredWork = services.map(service => {
  const choice = workByService[service.name];
  const entry = portfolioEntries.find(item => item.id === choice?.id);
  if (!entry) throw new Error(`Missing featured work for ${service.name}`);
  return { href: entry.href, label: choice.label };
});
const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

export default function ServiceReveal() {
  const section = useRef<HTMLElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const context = useRef<HTMLParagraphElement>(null);
  const workLink = useRef<HTMLAnchorElement>(null);
  const serviceList = useRef<HTMLDListElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [browseList, setBrowseList] = useState(false);

  useLayoutEffect(() => {
    const root = section.current, track = lane.current, title = name.current;
    const caption = context.current, number = counter.current, link = workLink.current, list = serviceList.current;
    if (!root || !track || !title || !caption || !number || !link || !list) return;
    if (browseList) {
      ScrollTrigger.refresh();
      list.querySelector('a')?.focus();
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    return watchHomepageScene(root, () => {
      link.hidden = true;
      list.inert = true;
      root.dataset.animated = '';
      let active = -1;
      const lastStop = services.length * 2;
      const playhead = { stop: 0 };
      let destination = -1;
      let motion: gsap.core.Tween | undefined;
      function render() {
        const position = playhead.stop / 2;
        const index = Math.min(services.length - 1, Math.floor(position));
        const phase = position - index;
        const right = index % 2 === 0;
        if (index !== active) {
          track!.dataset.side = right ? 'right' : 'left';
          title!.textContent = services[index].name;
          caption!.textContent = services[index].description;
          link!.href = featuredWork[index].href;
          link!.textContent = featuredWork[index].label;
          number!.textContent = sequenceNumber(index + 1);
          active = index;
        }
        // The text box spans the lane, so a full translation clears either edge.
        const enter = smooth(phase / .28);
        const exit = smooth((phase - .52) / .48);
        const shift = (right ? 1 : -1) * (enter - 1 + exit);
        track!.style.setProperty('--emerge', String(enter));
        root!.style.setProperty('--service-light', String(.56 * enter * (1 - exit)));
        title!.style.transform = `translateX(${shift * 100}%)`;
        caption!.style.opacity = String(smooth((phase - .29) / .16) * (1 - smooth((phase - .5) / .13)));
        link!.hidden = !!motion || Math.abs(playhead.stop - (index * 2 + 1)) > .001;
      }
      function playNext() {
        const remaining = destination - playhead.stop;
        if (!remaining) return;
        const next = playhead.stop + Math.sign(remaining);
        link!.hidden = true;
        motion = gsap.to(playhead, {
          stop:next, duration:next % 2 ? .62 : .5, ease:'sine.inOut', onUpdate:render,
          onComplete: () => { motion = undefined; render(); playNext(); },
        });
      }
      function settle(self: ScrollTrigger) {
        const next = Math.round(self.progress * lastStop);
        if (next === destination) return;
        const adjacent = Math.abs(next - destination) === 1 && destination >= 0;
        destination = next;
        if (adjacent && scrollY >= self.start - 2 && scrollY <= self.end + 2) {
          if (!motion) playNext();
        } else {
          motion?.kill();
          motion = undefined;
          playhead.stop = next;
          render();
        }
      }
      const passage = ScrollTrigger.create({
        trigger: root, start: () => 'top ' + getComputedStyle(root).scrollMarginTop,
        end: 'bottom bottom', invalidateOnRefresh: true, onRefresh:settle, onUpdate:settle,
      });
      const release = listenForSteps(root, direction => {
        if (scrollY < passage.start - 2 || scrollY > passage.end + 2) return false;
        const next = destination + direction;
        if (next < 0 || next > lastStop) return false;
        window.scrollTo({top:passage.start + (passage.end - passage.start) * next / lastStop, behavior:'instant'});
        passage.update();
        return true;
      });
      return () => { release(); motion?.kill(); link.hidden = true; list.inert = false; delete root.dataset.animated; root.style.removeProperty('--service-light'); };
    });
  }, [browseList]);

  return <section id="services" ref={section} className={s.section} aria-labelledby="services-title">
    <div className={s.stage}>
      <header className={s.heading}><h2 id="services-title">Services<span>.</span></h2>
        <div className={s.headingActions}><button type="button" className={s.browse} onClick={() => setBrowseList(true)}>Browse all services</button>
          <div className={s.count} aria-hidden="true"><span ref={counter}>01</span> / {sequenceNumber(services.length)}</div></div>
      </header>
      <div className={s.scene} data-service-mark="">
        <div className={s.mark} aria-hidden="true"><img src="/assets/mark.svg" alt="" width="40" height="40" /></div>
        <div ref={lane} className={s.lane} data-side="right"><span ref={name}>{services[0].name}</span></div>
        <div className={s.caption}><p ref={context}>{services[0].description}</p><a ref={workLink} href={featuredWork[0].href} hidden>{featuredWork[0].label}</a></div>
      </div>
    </div>
    <dl ref={serviceList} className={s.list}>{services.map((service, index) => <div key={service.name}>
      <dt>{service.name}</dt><dd>{service.description} <a href={featuredWork[index].href}>{featuredWork[index].label}</a></dd>
    </div>)}</dl>
  </section>;
}
