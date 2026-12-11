'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { services } from '../lib/catalog';
import { portfolioEntries } from '../lib/portfolio';
import { watchHomepageMotion, watchHomepageScene } from './homepage-motion';
import { listenForSteps } from './scroll-step-gestures';
import s from './ServiceReveal.module.css';

const sequenceNumber = (n: number) => String(n).padStart(2, '0');
const workByService: Record<(typeof services)[number]['name'], string | null> = {
  'Web Development': 'web-work-study',
  'Mobile Apps': 'mobile-work-study',
  'E-commerce': 'commerce-work-study',
  'Branding & Growth Marketing': 'brand-work-study',
  'Custom Software': 'erp',
  'UI/UX Design': 'ux-work-study',
  'AI & Automation': 'vision',
  'Cloud & DevOps': 'cloud-work-study',
  'E-book Design': null,
  'Animation & Motion Graphics': null,
};
const featuredWork = services.map(service => {
  const projectId = workByService[service.name];
  if (!projectId) return {
    title: service.name === 'E-book Design' ? 'Plan an e-book' : 'Plan an animation',
    image: '', href: '#project-intake', link: { 'data-plan': '', 'data-plan-service': service.name },
  };
  const entry = portfolioEntries.find(item => item.id === projectId);
  if (!entry) throw new Error(`Missing featured work for ${service.name}`);
  return { ...entry, link: { 'aria-label': `${service.name}: view ${entry.title}` } };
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
  const serviceList = useRef<HTMLDListElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const viewSwitch = useRef<HTMLButtonElement>(null);
  const restoreScene = useRef(false);
  const [browseList, setBrowseList] = useState(false);

  useLayoutEffect(() => {
    const root = section.current, track = lane.current, title = name.current;
    const caption = context.current, number = counter.current, list = serviceList.current;
    if (!root || !track || !title || !caption || !number || !list) return;
    if (browseList) {
      ScrollTrigger.refresh();
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
      list.querySelector('a')?.focus({ preventScroll: true });
      return watchHomepageMotion(enabled => {
        root.toggleAttribute('data-can-return', enabled);
        return () => root.removeAttribute('data-can-return');
      });
    }
    gsap.registerPlugin(ScrollTrigger, SplitText);
    return watchHomepageScene(root, () => {
      list.inert = true;
      root.dataset.animated = '';
      let active = -1;
      const lastStop = services.length + 1;
      const playhead = { stop: 0 };
      let destination = -1;
      let motion: gsap.core.Tween | undefined;
      let captionLines: SplitText | undefined;
      function render() {
        const position = playhead.stop / 2;
        const index = Math.min(services.length - 1, Math.floor(position));
        const phase = position - index;
        const right = index % 2 === 0;
        if (index !== active) {
          track!.dataset.side = right ? 'right' : 'left';
          title!.textContent = services[index].name;
          captionLines?.revert();
          caption!.textContent = services[index].description;
          captionLines = SplitText.create(caption!, {
            type: 'lines', mask: 'lines', autoSplit: true, tag: 'span',
            onSplit: ({ lines }) => lines.forEach((line, i) => {
              const element = line as HTMLElement;
              element.dataset.captionLine = '';
              element.style.setProperty('--line-delay', `${i * 30}ms`);
            }),
          });
          number!.textContent = sequenceNumber(index + 1);
          active = index;
        }
        // The text box spans the lane, so a full translation clears either edge.
        const enter = smooth((phase - .045) / .235);
        const exit = smooth((phase - .52) / .48);
        const shift = (right ? 1 : -1) * (enter - 1 + exit);
        track!.style.setProperty('--emerge', String(enter));
        root!.style.setProperty('--service-light', String(.56 * enter * (1 - exit)));
        title!.style.transform = `translateX(${shift * 100}%)`;
        caption!.style.opacity = String(smooth((phase - .29) / .16) * (1 - smooth((phase - .5) / .13)));
        caption!.toggleAttribute('data-reading', phase >= .28 && phase <= .57);
      }
      function settle(self: ScrollTrigger) {
        const next = Math.round(self.progress * lastStop);
        if (next === destination) return;
        const adjacent = Math.abs(next - destination) === 1 && destination >= 0;
        destination = next;
        // Only the entry and exit of the section can rest on an empty lane.
        const pose = Math.max(0, Math.min(services.length * 2, next * 2 - 1));
        motion?.kill();
        if (adjacent && scrollY >= self.start - 2 && scrollY <= self.end + 2) {
          motion = gsap.to(playhead, {
            stop: pose, duration: next === 0 || next === lastStop ? .5 : .72,
            ease: 'sine.inOut', onUpdate: render,
          });
        } else {
          playhead.stop = pose;
          render();
        }
      }
      const passage = ScrollTrigger.create({
        trigger: root, start: () => 'top ' + getComputedStyle(root).scrollMarginTop,
        end: 'bottom bottom', invalidateOnRefresh: true, onRefresh:settle, onUpdate:settle,
      });
      if (restoreScene.current) {
        restoreScene.current = false;
        root.scrollIntoView({ block: 'start', behavior: 'instant' });
        viewSwitch.current?.focus({ preventScroll: true });
        ScrollTrigger.refresh();
      }
      const release = listenForSteps(root, direction => {
        if (scrollY < passage.start - 2 || scrollY > passage.end + 2) return false;
        const next = destination + direction;
        if (next < 0 || next > lastStop) return false;
        window.scrollTo({top:passage.start + (passage.end - passage.start) * next / lastStop, behavior:'instant'});
        passage.update();
        return true;
      });
      return () => {
        release();
        motion?.kill();
        captionLines?.revert();
        list.inert = false;
        delete root.dataset.animated;
        root.style.removeProperty('--service-light');
      };
    });
  }, [browseList]);

  return <section id="services" ref={section} className={s.section} data-directory-open={browseList || undefined} aria-labelledby="services-title">
    <div className={s.stage}>
      <header className={s.heading}><h2 id="services-title">Services<span>.</span></h2>
        <div className={s.headingActions}><button ref={viewSwitch} type="button" className={`action action-primary ${s.browse}`} aria-controls="service-directory" aria-expanded={browseList} onClick={() => {
          restoreScene.current = browseList;
          setBrowseList(!browseList);
        }}>{browseList ? 'Back to animation' : 'Browse all services'}</button>
          <div className={s.count} aria-hidden="true"><span ref={counter}>01</span> / {sequenceNumber(services.length)}</div></div>
      </header>
      <div className={s.scene} data-service-mark="">
        <div className={s.mark} aria-hidden="true">
          <img src="/assets/mark.svg" alt="" width="40" height="40" />
        </div>
        <div ref={lane} className={s.lane} data-side="right"><span ref={name}>{services[0].name}</span></div>
        <p className={s.caption} ref={context}>{services[0].description}</p>
      </div>
    </div>
    <dl id="service-directory" ref={serviceList} className={s.list}>{services.map((service, index) => <div key={service.name} data-inquiry={!featuredWork[index].image || undefined}>
      <dt><a href={featuredWork[index].href} {...featuredWork[index].link}>{service.name}</a></dt>
      <dd>{service.description}<span className={s.projectName}>{featuredWork[index].title}</span>
        {featuredWork[index].image && <img className={s.projectImage} src={`/assets/walls/${featuredWork[index].image.split('/').pop()}`} alt="" loading="lazy" decoding="async" width="120" height="90" />}
      </dd>
    </div>)}</dl>
  </section>;
}
