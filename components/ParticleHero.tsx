'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

type Grain = { x: number; y: number; phase: number; dx: number; dy: number; hit: number; heat: number };

export default function ParticleHero() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest('section');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !hero || !ctx) return;
    const art = new Image();
    const base = document.createElement('canvas');
    const plate = base.getContext('2d', { willReadFrequently: true });
    if (!plate) return;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const brush = sprite.getContext('2d')!;
    const lime = getComputedStyle(document.documentElement).getPropertyValue('--lime').trim();
    const halo = brush.createRadialGradient(16,16,0,16,16,16);
    halo.addColorStop(0,lime); halo.addColorStop(.15,lime);
    halo.addColorStop(.40,lime+'77'); halo.addColorStop(1,lime+'00');
    brush.fillStyle=halo; brush.fillRect(0,0,32,32);

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const grains: Grain[] = [];
    const lit = new Set<Grain>();
    let pixelRatio=1, cell=3, visible=false, ready=false;
    let previous: { x:number; y:number; time:number } | null = null;
    let lastFrame=0;

    function rebuild() {
      if (!ready || !canvas || !plate || !ctx) return;
      pixelRatio=Math.min(devicePixelRatio || 1,1.5);
      const width=Math.round(canvas.clientWidth*pixelRatio);
      const height=Math.round(canvas.clientHeight*pixelRatio);
      if(!width || !height) return;
      canvas.width=base.width=width; canvas.height=base.height=height;
      const scale=Math.max(width/art.naturalWidth,height/art.naturalHeight);
      const drawWidth=art.naturalWidth*scale, drawHeight=art.naturalHeight*scale;
      plate.drawImage(art,(width-drawWidth)/2,(height-drawHeight)/2,drawWidth,drawHeight);
      const pixels=plate.getImageData(0,0,width,height).data;
      cell=Math.max(2,Math.round(3*pixelRatio));
      grains.length=0; lit.clear(); previous=null;
      for(let y=0;y<height-cell;y+=cell) {
        for(let x=0;x<width-cell;x+=cell) {
          const index=4*((y+(cell>>1))*width+x+(cell>>1));
          if(pixels[index+1]<38) continue;
          grains.push({x,y,phase:Math.sin(x*.31+y*.89),dx:0,dy:0,hit:0,heat:0});
        }
      }
      ctx.drawImage(base,0,0);
    }

    function paint() {
      if(!ctx || !canvas || !ready || !visible || document.hidden || motion.matches) return;
      const now=performance.now();
      if(now-lastFrame<30) return;
      lastFrame=now;
      ctx.drawImage(base,0,0);
      // A sparse set of highlights travels tangentially along the accretion disk.
      ctx.fillStyle=lime;
      for(let i=0;i<grains.length;i+=75) {
        const g=grains[i], t=now*.001+g.phase*5;
        const angle=Math.atan2(g.y-canvas.height*.49,g.x-canvas.width*.50);
        const travel=Math.sin(t)*4*pixelRatio;
        ctx.globalAlpha=.12+.34*(1+Math.cos(t+angle))/2;
        ctx.fillRect(g.x-Math.sin(angle)*travel,g.y+Math.cos(angle)*travel,1.45*pixelRatio,1.45*pixelRatio);
      }
      for(const g of lit) {
        const age=Math.max(0,(now-g.hit)/1000);
        if(age>1.55){lit.delete(g);continue;}
        const heat=g.heat*Math.exp(-3.3*age);
        const travel=(1-Math.exp(-19*age))*Math.exp(-3.6*age);
        const x=g.x+g.dx*travel, y=g.y+g.dy*travel;
        ctx.fillStyle='#030403';ctx.globalAlpha=Math.min(1,travel*2.7*g.heat);
        ctx.fillRect(g.x,g.y,cell,cell);
        ctx.drawImage(base,g.x,g.y,cell,cell,x,y,cell,cell);
        const size=cell*(2.5+3*heat);
        ctx.globalAlpha=Math.min(1,heat);
        ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
      }
      ctx.globalAlpha=1;
    }

    function move(event:PointerEvent) {
      if(!canvas || motion.matches || !visible) return;
      const box=canvas.getBoundingClientRect();
      const x=(event.clientX-box.left)*pixelRatio, y=(event.clientY-box.top)*pixelRatio;
      const time=performance.now();
      const from=previous || {x,y,time:time-16};
      const dx=x-from.x,dy=y-from.y, distanceSquared=dx*dx+dy*dy;
      const speed=Math.min(1,Math.sqrt(distanceSquared)/pixelRatio/Math.max(8,time-from.time)/2);
      previous={x,y,time};
      const radius=(32+speed*40)*pixelRatio;
      for(const g of grains) {
        if(g.x<Math.min(x,from.x)-radius || g.x>Math.max(x,from.x)+radius ||
           g.y<Math.min(y,from.y)-radius || g.y>Math.max(y,from.y)+radius) continue;
        const t=distanceSquared?Math.max(0,Math.min(1,((g.x-from.x)*dx+(g.y-from.y)*dy)/distanceSquared)):0;
        const rx=g.x-from.x-t*dx,ry=g.y-from.y-t*dy,d=Math.hypot(rx,ry);
        if(d>=radius) continue;
        const energy=(1-d/radius)*(.52+.48*speed);
        const angle=Math.atan2(ry,rx)+g.phase*.75;
        const push=energy*pixelRatio*(40+85*speed);
        g.dx=Math.cos(angle)*push;g.dy=Math.sin(angle)*push;
        g.heat=Math.max(energy,g.heat*Math.exp(-.004*Math.max(0,time-g.hit)));
        g.hit=time;lit.add(g);
      }
    }
    const release=()=>{previous=null;};
    function playback() {
      gsap.ticker.remove(paint);
      if(visible && !motion.matches && !document.hidden) gsap.ticker.add(paint);
      else {lit.clear();release();if(ready && ctx){ctx.globalAlpha=1;ctx.drawImage(base,0,0);}}
    }
    const resize=new ResizeObserver(rebuild);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback();});
    art.onload=()=>{ready=true;rebuild();playback();};
    art.src='/assets/black-hole.webp';
    resize.observe(canvas);observer.observe(hero);
    hero.addEventListener('pointermove',move);hero.addEventListener('pointerdown',move);
    hero.addEventListener('pointerleave',release);hero.addEventListener('pointercancel',release);
    hero.addEventListener('pointerup',release);
    motion.addEventListener('change',playback);document.addEventListener('visibilitychange',playback);
    return ()=>{
      art.onload=null;resize.disconnect();observer.disconnect();gsap.ticker.remove(paint);
      hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerdown',move);
      hero.removeEventListener('pointerleave',release);hero.removeEventListener('pointercancel',release);
      hero.removeEventListener('pointerup',release);
      motion.removeEventListener('change',playback);document.removeEventListener('visibilitychange',playback);
    };
  },[]);
  return <canvas ref={ref} id="sand" aria-hidden="true" />;
}
