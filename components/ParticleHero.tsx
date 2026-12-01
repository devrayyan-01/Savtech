'use client';

import { useEffect, useRef } from 'react';

// Both themes use the brand lime at the core. On paper, a darker edge
// gives small grains enough contrast to describe the full disk.
const vertexSource = `
attribute vec4 grain;
attribute vec4 motion;
uniform vec2 size;
uniform float spread;
uniform float time, density;
varying float strength, heat, glint, visibility;
void main() {
  vec2 position = vec2((grain.x - .5) * spread + .5, grain.y) + motion.xy / size;
  gl_Position = vec4((position * 2. - 1.) * vec2(1., -1.), 0., 1.);
  heat = motion.z;
  visibility = motion.w;
  float sparkle = pow(max(0., sin(time * .62 + grain.w * 91.)), 8.);
  strength = min(1., grain.z + sparkle * grain.w * grain.z * .55 + heat);
  float angle = atan(grain.y - .48, grain.x - .5);
  float sweep = .5 + .5 * cos(2. * angle - time * .32 + grain.w * 2.);
  glint = smoothstep(.984, .998, grain.w) * clamp(smoothstep(.15,.77,grain.z) * (.35 + .65 * sweep) + heat, 0., 1.);
  gl_PointSize = density * (1.65 + 5.2 * strength + heat * 4. + glint * 9.) * clamp(size.x / 800., .7, 1.15);
}`;
const fragmentSource = `
precision mediump float;
uniform vec3 lime;
uniform bool lightTheme;
varying float strength, heat, glint, visibility;
void main() {
  vec2 p = (gl_PointCoord - .5) * 2.;
  float r = length(p);
  float core = 1. - smoothstep(.12, mix(.48,.24,glint), r);
  float halo = exp(-4. * r * r) * (1. - smoothstep(.78, 1., r));
  vec3 color = mix(lime * .32, lime, smoothstep(.06, .55, strength + core * .30));
  float rays = exp(-24. * min(abs(p.x),abs(p.y))) * (1.-smoothstep(.07,.88,r)) * glint;
  float highlight = clamp(core * glint * 1.7 + rays * .65, 0., 1.);
  color = mix(color, mix(lime,vec3(1.),.53), highlight);
  float alpha = min(1., core * (.24 + strength * 1.4) + halo * (.12 + strength * .45 + heat * .2 + glint * .45) + rays * .7);
  if (lightTheme) {
    vec3 edge = lime * vec3(.32, .36, .24);
    float lit = smoothstep(.34, .94, core) * smoothstep(.30, .78, strength + heat);
    color = mix(edge, lime, max(lit, highlight));
    alpha = max(alpha, halo * min(.94, .40 + strength * .8));
  }
  gl_FragColor = vec4(color, alpha * visibility);
}`;

function makeProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return null; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

function sampleGrains(image: HTMLImageElement) {
  const sample = document.createElement('canvas');
  sample.width = 1000;
  sample.height = Math.round(sample.width * image.height / image.width);
  const ctx = sample.getContext('2d')!;
  ctx.drawImage(image, 0, 0, sample.width, sample.height);
  const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
  type Sample = { x: number; y: number; intensity: number; seed: number; angle: number; radius: number };
  const bands = new Map<number, Sample[]>();
  let state = 41;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  for (let y = 0; y < sample.height; y += 3) {
    for (let x = 0; x < sample.width; x += 3) {
      const px = Math.min(sample.width - 1, x + Math.floor(random() * 3));
      const py = Math.min(sample.height - 1, y + Math.floor(random() * 3));
      const intensity = pixels[(py * sample.width + px) * 4 + 1] / 255;
      if (intensity <= .045) continue;
      const nx = px / sample.width, ny = py / sample.height;
      const seed = random();
      // Group the artwork into narrow streamlines in its two projection planes.
      const u = (nx - .5) * 2;
      const rimY = ny - .51;
      const diskY = (ny - .64 + .31 * (nx - .5)) / .14;
      const rimRadius = Math.hypot(u, rimY);
      const diskRadius = Math.hypot(u, diskY);
      const disk = diskRadius <= 1.16 || rimRadius > .57;
      const radius = disk ? diskRadius : rimRadius;
      const key = (disk ? 1 : -1) * (1 + Math.floor(radius / .018));
      let band = bands.get(key);
      if (!band) { band = []; bands.set(key, band); }
      band.push({x:nx, y:ny, intensity, seed, radius, angle:Math.atan2(disk ? diskY : rimY,u)});
    }
  }
  const points: number[] = [];
  const lanes = [];
  const phases: number[] = [], radii: number[] = [], angleOffsets: number[] = [];
  const turn = 2 * Math.PI;
  for (const [key, samples] of bands) {
    const count = samples.length;
    if (count < 3) continue;
    samples.sort((a,b) => a.angle - b.angle);
    const disk = key > 0;
    lanes.push({first:points.length / 4, count, disk, period:disk ? 48 + 12 * key * .018 : 44});
    // Keep the density of the photographed streams, but smooth their angular
    // spacing. Unwrap the angle across the seam before taking the average.
    const window = Math.min(count - 1, Math.max(3, Math.round(count * .018)));
    const angleAt = (i: number) => samples[(i + count) % count].angle + Math.floor(i / count) * turn;
    let sum = 0;
    for (let j = -window; j <= window; j++) sum += angleAt(j);
    for (let i = 0; i < count; i++) {
      const p = samples[i];
      const phase = sum / (2 * window + 1);
      points.push(p.x,p.y,p.intensity,p.seed);
      phases.push(phase);
      radii.push(p.radius);
      angleOffsets.push(p.angle - phase);
      sum += angleAt(i + window + 1) - angleAt(i - window);
    }
  }
  return {grains:new Float32Array(points), lanes, phases:new Float64Array(phases),
    radii:new Float32Array(radii), angleOffsets:new Float32Array(angleOffsets)};
}

export default function ParticleHero() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest('section');
    if (!canvas || !hero) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
    if (!gl) return;
    const program = makeProgram(gl);
    if (!program) return;
    gl.useProgram(program);
    const bind = (name: string, length: number) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, length, gl.FLOAT, false, 0, 0);
      return buffer;
    };
    const homes = bind('grain', 4), offsets = bind('motion', 4);
    const size = gl.getUniformLocation(program, 'size'), time = gl.getUniformLocation(program, 'time');
    const density = gl.getUniformLocation(program, 'density');
    const spreadUniform = gl.getUniformLocation(program, 'spread');
    const lightTheme = gl.getUniformLocation(program, 'lightTheme');
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--lime').trim().slice(1);
    const color = parseInt(hex, 16);
    gl.uniform3f(gl.getUniformLocation(program, 'lime'), (color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, radius: 72, active: false, last: 0 };
    let field: ReturnType<typeof sampleGrains> | undefined;
    let motion = new Float32Array(), drift = new Float32Array(), velocity = new Float32Array();
    let width = 0, height = 0, visible = false, frame = 0, last = 0, elapsed = 0;
    let spread = 1;
    function draw(ms: number) {
      frame = 0;
      if (!field) return;
      const {grains, lanes, phases, radii, angleOffsets} = field;
      const dt = last ? (ms - last) / 1000 : 0;
      last = ms;
      elapsed += dt;
      const step = Math.min(dt * 60, 2), damping = Math.exp(-.25 * step);
      const activity = pointer.active ? Math.max(0, 1 - (ms - pointer.last) / 260) : 0;
      const reach2 = pointer.radius * pointer.radius;
      if (!reduced.matches) {
        for (const {first,count,period,disk} of lanes) {
          const phase = (elapsed % period) / period * count;
          const offset = Math.floor(phase), fraction = phase - offset;
          for (let i = 0; i < count; i++) {
            const index = first + i, g = index * 4, v = index * 2;
            const slot = (i + offset) % count;
            const from = phases[first + slot];
            const to = slot + 1 < count ? phases[first + slot + 1] : phases[first] + 2 * Math.PI;
            const angle = from + (to - from) * fraction + angleOffsets[index];
            const x = radii[index] * Math.cos(angle) * .5;
            const y = radii[index] * Math.sin(angle);
            const nx = .5 + x, ny = disk ? .64 - .31 * x + .14 * y : .51 + y;
            const dx = ((nx - .5) * spread + .5) * width + drift[v] - pointer.x;
            const dy = ny * height + drift[v + 1] - pointer.y;
            const distance2 = dx * dx + dy * dy;
            let heat = 0;
            if (activity > 0 && distance2 < reach2) {
              const distance = Math.sqrt(distance2) || .01;
              heat = (1 - distance / pointer.radius) * activity;
              const force = heat * 2.1 * step / distance;
              velocity[v] += dx * force;
              velocity[v + 1] += dy * force;
            }
            velocity[v] = (velocity[v] - drift[v] * .018 * step) * damping;
            velocity[v + 1] = (velocity[v + 1] - drift[v + 1] * .018 * step) * damping;
            drift[v] += velocity[v] * step;
            drift[v + 1] += velocity[v + 1] * step;
            motion[g] = (nx - grains[g]) * spread * width + drift[v];
            motion[g + 1] = (ny - grains[g + 1]) * height + drift[v + 1];
            motion[g + 2] = Math.max(heat, motion[g + 2] * damping);
            motion[g + 3] = 1;
          }
        }
      }
      gl!.bindBuffer(gl!.ARRAY_BUFFER, offsets);
      gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, motion);
      gl!.uniform1f(time, reduced.matches ? 0 : elapsed);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.POINTS, 0, grains.length / 4);
      canvas!.dataset.ready = 'true';
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (reduced.matches) {
        elapsed = 0; motion.fill(0); drift.fill(0); velocity.fill(0); pointer.active = false;
        for (let i = 3; i < motion.length; i += 4) motion[i] = 1;
      }
      if (visible && !document.hidden && width && field) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      spread = Math.max(1, Math.min(1.43, height * 1.26 / width));
      gl.uniform1f(spreadUniform, spread);
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, width, height);
      gl.uniform1f(density, dpr);
      sync();
    });
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const setTheme = () => {
      gl.uniform1i(lightTheme, Number(document.documentElement.dataset.theme === 'light'));
      sync();
    };
    const themeObserver = new MutationObserver(setTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    setTheme();
    const move = (event: PointerEvent) => {
      if (reduced.matches || !visible) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      const speed = pointer.active ? Math.hypot(x - pointer.x, y - pointer.y) / Math.max(8, performance.now() - pointer.last) : 0;
      Object.assign(pointer, { x, y, radius: Math.min(118, 64 + speed * 31), active: true, last: performance.now() });
    };
    const release = () => { pointer.active = false; };
    const endTouch = (event: PointerEvent) => { if (event.pointerType === 'touch') release(); };
    const image = new Image();
    image.onload = () => {
      field = sampleGrains(image);
      const {grains} = field;
      const count = grains.length / 4;
      motion = new Float32Array(count * 4);
      drift = new Float32Array(count * 2);
      velocity = new Float32Array(count * 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, homes); gl.bufferData(gl.ARRAY_BUFFER, grains, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, offsets); gl.bufferData(gl.ARRAY_BUFFER, motion, gl.DYNAMIC_DRAW);
      sync();
    };
    image.src = '/assets/black-hole.webp';
    resize.observe(canvas); visibility.observe(hero);
    hero.addEventListener('pointermove', move); hero.addEventListener('pointerdown', move);
    hero.addEventListener('pointerleave', release); hero.addEventListener('pointercancel', release);
    hero.addEventListener('pointerup', endTouch);
    reduced.addEventListener('change', sync); document.addEventListener('visibilitychange', sync);
    const lost = () => { delete canvas.dataset.ready; cancelAnimationFrame(frame); field = undefined; };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      image.onload = null; resize.disconnect(); visibility.disconnect(); themeObserver.disconnect(); cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerdown', move);
      hero.removeEventListener('pointerleave', release); hero.removeEventListener('pointercancel', release);
      hero.removeEventListener('pointerup', endTouch);
      reduced.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', lost);
      gl.deleteBuffer(homes); gl.deleteBuffer(offsets); gl.deleteProgram(program);
    };
  }, []);
  return <div className="hero-art" aria-hidden="true"><canvas id="sand" ref={ref} /></div>;
}
