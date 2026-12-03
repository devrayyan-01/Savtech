'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '../lib/catalog';
import s from './ServiceReveal.module.css';

const sequenceNumber = (n: number) => String(n).padStart(2, '0');
const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

export default function ServiceReveal() {
  const section = useRef<HTMLElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const context = useRef<HTMLParagraphElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = section.current, track = lane.current, title = name.current;
    const caption = context.current, number = counter.current;
    if (!root || !track || !title || !caption || !number) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference) and (min-height: 25rem)', () => {
      root.dataset.animated = '';
      let active = -1;
      function render(self: ScrollTrigger) {
        const position = self.progress * services.length;
        const index = Math.min(services.length - 1, Math.floor(position));
        const phase = position - index;
        const right = index % 2 === 0;
        if (index !== active) {
          track!.dataset.side = right ? 'right' : 'left';
          title!.textContent = services[index].name;
          caption!.textContent = services[index].description;
          number!.textContent = sequenceNumber(index + 1);
          active = index;
        }
        // The text box spans the lane, so a full translation clears either edge.
        const enter = smooth(phase / .28);
        const exit = smooth((phase - .77) / .23);
        const shift = (right ? 1 : -1) * (enter - 1 + exit);
        title!.style.transform = `translateX(${shift * 100}%)`;
        caption!.style.opacity = String(smooth((phase - .29) / .13) * (1 - smooth((phase - .68) / .09)));
      }
      ScrollTrigger.create({
        trigger: root, start: 'top 28%', end: 'bottom bottom', invalidateOnRefresh: true,
        onRefresh: render, onUpdate: render,
      });
      return () => { delete root.dataset.animated; };
    }, root);
    return () => media.revert();
  }, []);

  return <section id="services" ref={section} className={s.section} aria-labelledby="services-title">
    <div className={s.stage}>
      <header className={s.heading}><h2 id="services-title">Services<span>.</span></h2>
        <div className={s.count} aria-hidden="true"><span ref={counter}>01</span> / {sequenceNumber(services.length)}</div>
      </header>
      <div className={s.scene} data-service-mark="" aria-hidden="true">
        <div className={s.mark} />
        <div ref={lane} className={s.lane} data-side="right"><span ref={name}>{services[0].name}</span></div>
        <p ref={context} className={s.caption}>{services[0].description}</p>
      </div>
    </div>
    <dl className={s.list}>{services.map(service => <div key={service.name}>
      <dt>{service.name}</dt><dd>{service.description}</dd>
    </div>)}</dl>
  </section>;
}
