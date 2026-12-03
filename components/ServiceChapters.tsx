'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '../lib/catalog';
import s from './ServiceChapters.module.css';
import ServiceArtwork from './ServiceArtwork';

const titles = ['Make the first click count.', 'Book it on the move.', 'A shorter path to checkout.', 'Give your brand a voice.',
  'One place to run the work.', 'Design the next step.', 'Give routine work a route.', 'From commit to release.'];

export default function ServiceChapters({showMark = false}: {showMark?: boolean}) {
  const section = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
      const stage = root.querySelector<HTMLElement>('[data-service-mark]');
      if (stage) {
        root.dataset.markReady = '';
        const lanes = Array.from(stage.querySelectorAll<HTMLElement>('[data-lane]'));
        let starts: number[] = [];
        let finish = 0;
        let active = -1;
        function paint(y: number) {
          if (!starts.length) return;
          let index = 0;
          while (index + 1 < starts.length && y >= starts[index + 1]) index++;
          const progress = gsap.utils.clamp(0, 1, (y - starts[index]) / Math.max(1, (starts[index + 1] ?? finish) - starts[index]));
          // Travel out, hold for reading, then retract before the opposite lane opens.
          const travel = Math.min(1, progress / .28, index === lanes.length - 1 ? 1 : (1 - progress) / .16);
          const eased = travel * travel * (3 - 2 * travel);
          if (active !== index) {
            if (active >= 0) lanes[active].hidden = true;
            lanes[index].hidden = false;
            active = index;
          }
          lanes[index].style.setProperty('--shift', ((index % 2 ? 1 : -1) * (1 - eased) * 100).toFixed(2) + '%');
        }
        ScrollTrigger.create({trigger:root, start:'top bottom', end:'bottom top',
          onRefresh: self => {
            const y = self.scroll();
            const base = parseFloat(getComputedStyle(stage).top) + stage.offsetHeight;
            starts = chapters.map(chapter => chapter.getBoundingClientRect().top + y - base);
            starts[0] -= stage.offsetHeight;
            finish = root.getBoundingClientRect().bottom + y - base;
            paint(y);
          },
          onUpdate: self => paint(self.scroll()),
        });
      }
      chapters.forEach((chapter, i) => {
        const approach = {trigger:chapter, start:'top 96%', end:'top 30%', scrub:true, invalidateOnRefresh:true};
        gsap.fromTo(chapter.querySelector('[data-artwork]'), {y:24, rotation:2.4, scale:.94},
          {y:0, rotation:0, scale:1, ease:'none', scrollTrigger:approach});
        ScrollTrigger.create({trigger:chapter,start:'top 85%',end:'top 13%',invalidateOnRefresh:true,
          onUpdate: self => {
            chapter.style.setProperty('--study-progress',self.progress.toFixed(3));
            chapter.dataset.phase=String(Math.min(2,Math.floor(self.progress*3)));
          },
        });
        gsap.fromTo(chapter.querySelector('[data-meter]'), {scaleX:i/chapters.length},
          {scaleX:(i+1)/chapters.length, ease:'none', scrollTrigger:approach});
        if (i) gsap.to(chapters[i-1].querySelector('[data-panel]'), {scale:.96, y:-6, ease:'none',
          scrollTrigger:{trigger:chapter,start:'top 85%',end:'top 18%',scrub:true,invalidateOnRefresh:true}});
      });
      return () => {
        delete root.dataset.markReady;
        stage?.querySelectorAll<HTMLElement>('[data-lane]').forEach(lane => { lane.hidden = true; });
        chapters.forEach(chapter => { delete chapter.dataset.phase; chapter.style.removeProperty('--study-progress'); });
      };
    }, root);
    return () => media.revert();
  }, [showMark]);
  return <div className={s.chapters} ref={section}>
    {showMark && <div className={s.markStage} data-service-mark="" aria-hidden="true">
      <img src="/assets/mark.svg" alt="" width="40" height="40" />
      {services.map((service,i) => <div key={service.name} hidden className={s.lane} data-lane={i % 2 ? 'lower-left' : 'upper-right'}>
        <span>{service.name}</span>
      </div>)}
    </div>}
    {services.map((service,i) =>
    <article key={service.name} className={s.chapter} data-chapter="">
      <div className={s.panel} data-panel="">
        <div className={s.copy}><div className={s.meta}><span>{String(i+1).padStart(2,'0')} / 08</span>{service.name}</div>
          <h3>{titles[i]}</h3><p>{service.description}</p><p className={s.delivery}>{service.deliverables}</p>
          <div className={s.meter} aria-hidden="true"><i data-meter="" style={{transform:'scaleX('+((i+1)/8)+')'}}/></div>
        </div><ServiceArtwork index={i} />
      </div>
    </article>)}</div>;
}
