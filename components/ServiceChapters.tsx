'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '../lib/catalog';
import s from './ServiceChapters.module.css';
import ServiceArtwork from './ServiceArtwork';

const titles = ['Make the first click count.', 'Book it on the move.', 'A shorter path to checkout.', 'Give your brand a voice.',
  'One place to run the work.', 'Design the next step.', 'Give routine work a route.', 'From commit to release.',
  'Give every chapter room to breathe.', 'Explain it in motion.'];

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
        const approach = {trigger:chapter, start:'top 82%', once:true};
        gsap.fromTo(chapter.querySelector('[data-artwork]'), {y:24, rotation:2.4, scale:.94},
          {y:0, rotation:0, scale:1, duration:.5, ease:'power2.out', scrollTrigger:approach});
        const study = {progress:0};
        gsap.to(study,{progress:1, duration:.9, ease:'none',scrollTrigger:approach,
          onUpdate: () => {
            chapter.style.setProperty('--study-progress',study.progress.toFixed(3));
            chapter.dataset.phase=String(Math.min(2,Math.floor(study.progress*3)));
          },
        });
        gsap.fromTo(chapter.querySelector('[data-meter]'), {scaleX:i/chapters.length},
          {scaleX:(i+1)/chapters.length, duration:.5, ease:'power2.out', scrollTrigger:approach});
        if (i) gsap.to(chapters[i-1].querySelector('[data-panel]'), {scale:.96, y:-6, duration:.32, ease:'power2.out',
          scrollTrigger:{trigger:chapter,start:'top 82%',toggleActions:'play none none reverse'}});
      });
      return () => chapters.forEach(chapter => { delete chapter.dataset.phase; chapter.style.removeProperty('--study-progress'); });
    }, root);
    return () => media.revert();
  }, []);
  return <div className={s.chapters} ref={section}>{services.map((service,i) =>
    <article key={service.name} className={s.chapter} data-chapter="">
      <div className={s.panel} data-panel="">
        <div className={s.copy}><div className={s.meta}><span>{String(i+1).padStart(2,'0')} / {services.length}</span>{service.name}</div>
          <h3>{titles[i]}</h3><p>{service.description}</p><p className={s.delivery}>{service.deliverables}</p>
          <div className={s.meter} aria-hidden="true"><i data-meter="" style={{transform:'scaleX('+((i+1)/services.length)+')'}}/></div>
        </div><ServiceArtwork index={i} />
      </div>
    </article>)}</div>;
}
