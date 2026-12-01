'use client';

import { useEffect, useRef } from 'react';

// Both themes use the brand lime at the core. On paper, a darker edge
// gives small grains enough contrast to describe the full disk.
const vertexSource = `
attribute vec4 grain;
attribute vec3 motion;
uniform vec2 size;
uniform float spread;
uniform float time, density;
varying float strength, heat, glint;
void main() {
  vec2 position = vec2((grain.x - .5) * spread + .5, grain.y) + motion.xy / size;
  gl_Position = vec4((position * 2. - 1.) * vec2(1., -1.), 0., 1.);
  heat = motion.z;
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
varying float strength, heat, glint;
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
  gl_FragColor = vec4(color, alpha);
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
  const points: number[] = [];
  const paths: number[] = [];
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
      points.push(nx, ny, intensity, seed);
      // Deproject the tilted foreground disk separately from the almost circular lens.
      // Still grains preserve the original artwork's asymmetrical bands of light.
      const u = (nx - .5) * 2;
      const rimY = ny - .51;
      const diskY = (ny - .64 + .31 * (nx - .5)) / .14;
      const rimRadius = Math.hypot(u, rimY);
      const diskRadius = Math.hypot(u, diskY);
      const onDisk = diskRadius >= .38 && diskRadius <= 1.15;
      const onRim = rimRadius >= .35 && rimRadius <= .54;
      const path = seed < .46 || seed > .984 ? (onDisk ? 2 : onRim ? 1 : 0) : 0;
      paths.push(path, u, onDisk ? diskY : rimY);
    }
  }
  return { grains: new Float32Array(points), paths: new Float32Array(paths) };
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
    const homes = bind('grain', 4), offsets = bind('motion', 3);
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
    let grains = new Float32Array(), paths = new Float32Array(), motion = new Float32Array(), velocity = new Float32Array();
    let width = 0, height = 0, visible = false, frame = 0, last = 0, elapsed = 0;
    let spread = 1;
    function draw(ms: number) {
      frame = 0;
      const dt = last ? Math.min((ms - last) / 1000, 1 / 30) : 1 / 60;
      last = ms;
      elapsed += dt;
      const step = dt * 60, damping = Math.pow(.88, step);
      const rimCos = Math.cos(elapsed * .14) - 1, rimSin = Math.sin(elapsed * .14);
      const diskCos = Math.cos(elapsed * .105) - 1, diskSin = Math.sin(elapsed * .105);
      const bank = .064 * Math.sin(elapsed * .15);
      const bankCos = Math.cos(bank), bankSin = Math.sin(bank);
      const activity = pointer.active ? Math.max(0, 1 - (ms - pointer.last) / 260) : 0;
      const reach2 = pointer.radius * pointer.radius;
      if (!reduced.matches) {
        for (let g = 0, m = 0, v = 0; g < grains.length; g += 4, m += 3, v += 2) {
          const u = (grains[g] - .5) * spread * width, w = (grains[g + 1] - .5) * height;
          let orbitX = 0, orbitY = 0;
          if (paths[m]) {
            const disk = paths[m] === 2;
            const cosine = disk ? diskCos : rimCos, sine = disk ? diskSin : rimSin;
            const a = paths[m + 1], b = paths[m + 2];
            const shiftX = (a * cosine - b * sine) / 2;
            orbitX = shiftX * spread * width;
            orbitY = ((a * sine + b * cosine) * (disk ? .14 : 1) - (disk ? .31 * shiftX : 0)) * height;
          }
          // Bank the complete silhouette around its centre, including the outer dust lanes.
          const sceneX = u + orbitX, sceneY = w + orbitY;
          orbitX = sceneX * bankCos - sceneY * bankSin - u;
          orbitY = sceneX * bankSin + sceneY * bankCos - w;
          const dx = width * .5 + u + motion[m] - pointer.x;
          const dy = height * .5 + w + motion[m + 1] - pointer.y;
          const distance2 = dx * dx + dy * dy;
          let heat = 0;
          if (activity > 0 && distance2 < reach2) {
            const distance = Math.sqrt(distance2) || .01;
            heat = (1 - distance / pointer.radius) * activity;
            const force = heat * 2.1 * step / distance;
            velocity[v] += dx * force;
            velocity[v + 1] += dy * force;
          }
          velocity[v] = (velocity[v] - (motion[m] - orbitX) * .018 * step) * damping;
          velocity[v + 1] = (velocity[v + 1] - (motion[m + 1] - orbitY) * .018 * step) * damping;
          motion[m] += velocity[v] * step;
          motion[m + 1] += velocity[v + 1] * step;
          motion[m + 2] = Math.max(heat, motion[m + 2] * damping);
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
      if (reduced.matches) { elapsed = 0; motion.fill(0); velocity.fill(0); pointer.active = false; }
      if (visible && !document.hidden && width && grains.length) frame = requestAnimationFrame(draw);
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
      ({grains, paths} = sampleGrains(image));
      const count = grains.length / 4;
      motion = new Float32Array(count * 3);
      velocity = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        const seed = grains[i * 4 + 3], angle = seed * 301;
        motion[i * 3] = Math.cos(angle) * seed * canvas.clientWidth * .012;
        motion[i * 3 + 1] = Math.sin(angle) * seed * canvas.clientHeight * .013;
      }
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
    const lost = () => { delete canvas.dataset.ready; cancelAnimationFrame(frame); grains = new Float32Array(); };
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
