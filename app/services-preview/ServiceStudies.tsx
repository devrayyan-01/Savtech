'use client';

import { useState } from 'react';
import { services } from '../../lib/catalog';
import s from './studies.module.css';
import ServiceArtwork from '../../components/ServiceArtwork';
import ServiceChapters from '../../components/ServiceChapters';
import HoverIcon from '../../components/HoverIcon';

export default function ServiceStudies({ initialChapters = false }: { initialChapters?: boolean }) {
  const [chapter, setChapter] = useState(initialChapters);
  const [index, setIndex] = useState(0);
  return <div className={s.preview}>
    <div className={s.heading}><h1>Services<span>.</span></h1>
      <div className={s.switcher} role="group" aria-label="Preview design">
        <button aria-pressed={!chapter} onClick={() => setChapter(false)}>Service index</button>
        <button aria-pressed={chapter} onClick={() => setChapter(true)}>Scroll chapters</button>
      </div>
    </div>
    {chapter ? <ServiceChapters /> :
      <div className={s.index}>
        <div className={s.menu} role="group" aria-label="Choose a service">{services.map((service, i) =>
          <button key={service.name} aria-pressed={index===i} aria-controls="service-detail"
            onClick={() => setIndex(i)} onFocus={() => setIndex(i)} onPointerEnter={e => { if(e.pointerType==='mouse') setIndex(i); }}>
            {service.name}<HoverIcon name="upRight" />
          </button>)}</div>
        <article className={s.detail} id="service-detail"><div key={index} className={s.reveal}><ServiceArtwork index={index} />
          <div className={s.detailCopy}><h2>{services[index].name}</h2><p>{services[index].description}</p><p>{services[index].deliverables}</p></div>
        </div></article>
      </div>}
  </div>;
}
