(() => {
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('sand');
  const ctx = canvas?.getContext('2d');
  if (!hero || !ctx) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: -1000, y: -1000, active: false, radius: 90 };
  const grains = [];
  const assembly = { progress: motion.matches || !window.gsap ? 1 : 0 };
  let assemblyTween;
  let width = 0;
  let height = 0;
  let visible = true;
  let animating = false;
  let seed = 41;

  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function cubic(a, b, c, d, t) {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  }

  // Three connected bends form the spine of a large calligraphic S.
  function spine(t) {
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

  function render() {
    ctx.clearRect(0, 0, width, height);
    for (const grain of grains) {
      ctx.globalAlpha = grain.alpha;
      ctx.fillStyle = grain.color;
      ctx.fillRect(grain.x, grain.y, grain.size, grain.size);
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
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
      ? { x: 0, y: height * .65, w: width, h: height * .35 }
      : { x: width * .46, y: 0, w: width * .54, h: height };
    const stroke = Math.min(area.w, area.h) * (mobile ? .014 : .013);
    const count = mobile ? 2700 : 5500;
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
      const band = (i % 11) - 5;
      const taper = .48 + .52 * Math.pow(Math.sin(Math.PI * t), .4);
      const filament = Math.sin(t * Math.PI * 8 + band * .42) * .32;
      const offset = (band + filament + (random() - .5) * 1.4) * stroke * taper;
      const x = area.x + sx * area.w - dy / length * offset;
      const y = area.y + sy * area.h + dx / length * offset;
      const glint = random();
      const scatterX = Math.max(area.x + 3, Math.min(area.x + area.w - 3, x + (random() - .5) * area.w * .58)) - x;
      const scatterY = Math.max(area.y + 3, Math.min(area.y + area.h - 3, y + (random() - .5) * area.h * .55)) - y;
      grains.push({
        x: x + scatterX * (1 - assembly.progress),
        y: y + scatterY * (1 - assembly.progress),
        homeX: x, homeY: y, scatterX, scatterY, vx: 0, vy: 0,
        size: glint > .985 ? 2.4 : .7 + random() * 1.05,
        alpha: .40 + random() * .56,
        color: glint > .93 ? '#f2ffd1' : glint > .43 ? '#d3f579' : '#addb50',
      });
    }
    render();
  }

  function move(event) {
    if (motion.matches || (event.pointerType === 'touch' && event.type !== 'pointerdown' && !pointer.active)) return;
    const rect = hero.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const speed = pointer.active ? Math.hypot(x - pointer.x, y - pointer.y) : 0;
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    pointer.radius = Math.min(170, 75 + speed * 1.8);
    animating = true;
  }

  function release() { pointer.active = false; }
  hero.addEventListener('pointermove', move);
  hero.addEventListener('pointerdown', move);
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointerup', (event) => { if (event.pointerType === 'touch') release(); });
  hero.addEventListener('pointercancel', release);

  motion.addEventListener?.('change', () => {
    if (motion.matches) {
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
    }
  });

  const tick = () => {
    if (motion.matches || !visible || document.visibilityState === 'hidden' || (!pointer.active && !animating)) return;
    const step = Math.min(window.gsap?.ticker.deltaRatio() || 1, 2);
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

  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(hero);
  else window.addEventListener('resize', resize);
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(hero);
  }
  window.gsap?.ticker.add(tick);
  if (!motion.matches && window.gsap) {
    assemblyTween = window.gsap.to(assembly, {
      progress: 1,
      duration: 2.2,
      ease: 'power3.inOut',
      onUpdate: () => { animating = true; },
    });
  }
})();
