'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '../lib/catalog';
import s from './ServiceChapters.module.css';

const titles = ['Make the first click count.', 'Book it on the move.', 'A shorter path to checkout.', 'Give your brand a voice.',
  'One place to run the work.', 'Design the next step.', 'Give routine work a route.', 'From commit to release.'];

export default function ServiceChapters() {
  const section = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
      chapters.forEach((chapter, i) => {
        const approach = {trigger:chapter, start:'top 96%', end:'top 30%', scrub:true, invalidateOnRefresh:true};
        gsap.fromTo(chapter.querySelector('[data-artwork]'), {yPercent:3, scale:1.10},
          {yPercent:0, scale:1, ease:'none', scrollTrigger:approach});
        gsap.fromTo(chapter.querySelector('[data-meter]'), {scaleX:i/chapters.length},
          {scaleX:(i+1)/chapters.length, ease:'none', scrollTrigger:approach});
        if (i) gsap.to(chapters[i-1].querySelector('[data-panel]'), {scale:.96, y:-6, ease:'none',
          scrollTrigger:{trigger:chapter,start:'top 85%',end:'top 18%',scrub:true,invalidateOnRefresh:true}});
      });
    }, root);
    return () => media.revert();
  }, []);
  return <div className={s.chapters} ref={section}>{services.map((service,i) =>
    <article key={service.name} className={s.chapter} data-chapter="">
      <div className={s.panel} data-panel="">
        <div className={s.copy}><div className={s.meta}><span>{String(i+1).padStart(2,'0')} / 08</span>{service.name}</div>
          <h3>{titles[i]}</h3><p>{service.description}</p><p className={s.delivery}>{service.deliverables}</p>
          <div className={s.meter} aria-hidden="true"><i data-meter="" style={{transform:'scaleX('+((i+1)/8)+')'}}/></div>
        </div><div className={s.scene} data-scene={i} aria-hidden="true"><div className={s.art} data-artwork=""><img src={service.image} alt="" loading="lazy" decoding="async" /></div></div>
      </div>
    </article>)}</div>;
}
