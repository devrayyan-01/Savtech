'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

type Grain = {
  x: number; y: number; homeX: number; homeY: number;
  scatterX: number; scatterY: number; vx: number; vy: number;
  size: number; alpha: number; color: string;
};

function cubic(a: number, b: number, c: number, d: number, t: number) {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

// Three joined bends trace the complete calligraphic S.
function spine(t: number): [number, number] {
  if (t < 1 / 3) {
    const u = t * 3;
    return [cubic(.79, .53, .16, .20, u), cubic(.14, .04, .11, .33, u)];
  }
  if (t < 2 / 3) {
    const u = (t - 1 / 3) * 3;
    return [cubic(.20, .24, .81, .78, u), cubic(.33, .53, .38, .60, u)];
  }
  const u = (t - 2 / 3) * 3;
  return [cubic(.78, .82, .48, .18, u), cubic(.60, .85, .96, .85, u)];
}

export default function ParticleHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.closest<HTMLElement>('.hero');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !hero || !ctx) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: -1000, y: -1000, active: false, radius: 90 };
    const assembly = { progress: motion.matches ? 1 : 0 };
    const grains: Grain[] = [];
    let width = 0;
    let height = 0;
    let seed = 41;
    let visible = true;
    let animating = false;
    let lastPointerTime = 0;
    let assemblyTween: gsap.core.Tween | undefined;

    const random = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const grain of grains) {
        ctx.globalAlpha = grain.alpha;
        ctx.fillStyle = grain.color;
        ctx.fillRect(grain.x, grain.y, grain.size, grain.size);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const nextWidth = Math.round(rect.width);
      const nextHeight = Math.round(rect.height);
      if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return;
      width = nextWidth;
      height = nextHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const mobile = width < 700;
      const area = mobile
        ? { x: width * .04, y: height * .60, w: width * .92, h: height * .37 }
        : { x: width * .45, y: height * .035, w: width * .53, h: height * .93 };
      const stroke = Math.min(area.w, area.h) * (mobile ? .012 : .014);
      const count = mobile ? 2800 : 6000;
      grains.length = 0;
      seed = 41;
      for (let i = 0; i < count; i++) {
        const t = (i + random() * .8) / count;
        const [sx, sy] = spine(t);
        const [prevX, prevY] = spine(Math.max(0, t - .001));
        const [nextX, nextY] = spine(Math.min(1, t + .001));
        const dx = (nextX - prevX) * area.w;
        const dy = (nextY - prevY) * area.h;
        const length = Math.hypot(dx, dy) || 1;
        const strand = i % 17 - 8;
        const taper = .42 + .58 * Math.pow(Math.sin(Math.PI * t), .4);
        const filament = Math.sin(t * (17 + (i % 5) * 2) + strand * .38) * .34
          + Math.sin(t * 43 + strand * .62) * .12;
        const offset = (strand * .63 + filament + (random() - .5) * .85) * stroke * taper;
        const x = area.x + sx * area.w - dy / length * offset;
        const y = area.y + sy * area.h + dx / length * offset;
        const glint = random();
        const scatterX = Math.max(area.x + 3, Math.min(area.x + area.w - 3, x + (random() - .5) * area.w * .58)) - x;
        const scatterY = Math.max(area.y + 3, Math.min(area.y + area.h - 3, y + (random() - .5) * area.h * .55)) - y;
        grains.push({
          x: x + scatterX * (1 - assembly.progress),
          y: y + scatterY * (1 - assembly.progress),
          homeX: x, homeY: y, scatterX, scatterY, vx: 0, vy: 0,
          size: glint > .985 ? 2.2 : .6 + random() * 1.05,
          alpha: .36 + random() * .62,
          color: glint > .94 ? '#f5ffd9' : glint > .44 ? '#d6fa84' : '#aee15a',
        });
      }
      render();
    };

    const release = () => { pointer.active = false; lastPointerTime = 0; };
    const move = (event: PointerEvent) => {
      if (motion.matches || (event.pointerType === 'touch' && event.type !== 'pointerdown' && !pointer.active)) return;
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const now = event.timeStamp || performance.now();
      const elapsed = Math.max(8, now - lastPointerTime);
      const speed = pointer.active ? Math.hypot(x - pointer.x, y - pointer.y) / elapsed : 0;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      pointer.radius = Math.min(170, 72 + speed * 110);
      lastPointerTime = now;
      animating = true;
    };
    const pointerUp = (event: PointerEvent) => { if (event.pointerType === 'touch') release(); };
    const onMotionChange = () => {
      if (!motion.matches) return;
      assemblyTween?.kill();
      assembly.progress = 1;
      release();
      for (const grain of grains) {
        grain.x = grain.homeX;
        grain.y = grain.homeY;
        grain.vx = grain.vy = 0;
      }
      animating = false;
      render();
    };

    const tick = () => {
      if (motion.matches || !visible || document.visibilityState === 'hidden' || (!pointer.active && !animating)) return;
      const step = Math.min(gsap.ticker.deltaRatio(), 2);
      let moving = false;
      for (const grain of grains) {
        if (pointer.active) {
          const dx = grain.x - pointer.x;
          const dy = grain.y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < pointer.radius) {
            const force = (1 - distance / pointer.radius) * 2.1 * step;
            grain.vx += dx / distance * force;
            grain.vy += dy / distance * force;
          }
        }
        const targetX = grain.homeX + grain.scatterX * (1 - assembly.progress);
        const targetY = grain.homeY + grain.scatterY * (1 - assembly.progress);
        grain.vx = (grain.vx + (targetX - grain.x) * .018 * step) * .88;
        grain.vy = (grain.vy + (targetY - grain.y) * .018 * step) * .88;
        grain.x += grain.vx * step;
        grain.y += grain.vy * step;
        if (Math.abs(grain.vx) + Math.abs(grain.vy) > .015 || Math.abs(targetX - grain.x) + Math.abs(targetY - grain.y) > .15) moving = true;
      }
      if (pointer.active || moving) render();
      animating = moving;
    };

    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerdown', move);
    hero.addEventListener('pointerleave', release);
    hero.addEventListener('pointerup', pointerUp);
    hero.addEventListener('pointercancel', release);
    motion.addEventListener('change', onMotionChange);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(hero);
    else window.addEventListener('resize', resize);
    const intersectionObserver = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }) : null;
    intersectionObserver?.observe(hero);
    resize();
    gsap.ticker.add(tick);
    if (!motion.matches) {
      assemblyTween = gsap.to(assembly, {
        progress: 1, duration: 2.2, ease: 'power3.inOut',
        onUpdate: () => { animating = true; },
      });
    }

    return () => {
      assemblyTween?.kill();
      gsap.ticker.remove(tick);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener('resize', resize);
      motion.removeEventListener('change', onMotionChange);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerdown', move);
      hero.removeEventListener('pointerleave', release);
      hero.removeEventListener('pointerup', pointerUp);
      hero.removeEventListener('pointercancel', release);
    };
  }, []);

  return <canvas ref={canvasRef} id="sand" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: -1 }} />;
}
