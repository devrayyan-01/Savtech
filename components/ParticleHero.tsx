'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const vertex = `
precision highp float;
attribute vec4 seed;
uniform sampler2D film;
uniform vec2 viewport, pointer;
uniform float frameWidth, travel, pitch, pixelRatio, energy, journey;
varying mediump float intensity, heat, variation;
void main() {
  // A continuous stream per row. The wider paths bend around the horizon.
  float span = viewport.x + 80.;
  float speed = mix(10., 23., seed.w) * (seed.y < .54 ? 1. : -1.);
  float x = (fract(seed.x + travel * speed / span) * span - 40.) / viewport.x;
  float axis = (x - .5) * frameWidth;
  float bend = .55 * exp(-19. * axis * axis);
  float y = .54 + (seed.y - .54) * (1. + bend);
  vec2 tex = vec2(.5 + axis, .47 + (y - .5) * .75);
  vec2 home = vec2(x,y) * viewport;
  float tilt = -.075 * journey;
  vec2 center = viewport * vec2(.5,.54);
  home = center + mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt)) * (home - center);
  home.y -= journey * viewport.y * .055;
  intensity = texture2D(film, clamp(tex,0.,1.)).r;
  variation = seed.z;
  if (intensity < .016 || any(lessThan(tex,vec2(0.))) || any(greaterThan(tex,vec2(1.)))) {
    gl_Position = vec4(3.,3.,0.,1.);
    gl_PointSize = 1.;
    heat = 0.;
    return;
  }
  vec2 delta = home - pointer;
  float radius = length(delta);
  heat = energy * (1. - smoothstep(0., 105., radius));
  vec2 scatter = delta / max(1.,radius) * (5. + 20. * seed.z);
  scatter += (seed.zw - .5) * 10.;
  vec2 pos = (home + heat * scatter) / viewport;
  gl_Position = vec4((pos * 2. - 1.) * vec2(1.,-1.),0.,1.);
  gl_PointSize = pixelRatio * pitch * (.43 + .64 * sqrt(intensity) + .27 * variation + .32 * heat);
}`;

const fragment = `
precision mediump float;
uniform float lightTheme;
uniform vec3 lime;
varying mediump float intensity, heat, variation;
void main() {
  float r = length(gl_PointCoord * 2. - 1.);
  if (r >= 1.) discard;
  float core = 1. - smoothstep(.24, .93, r);
  float halo = (1. - r) * (1. - r);
  float level = min(1., sqrt(intensity) * (.86 + .24 * variation) + heat * .6);
  vec3 shadow = mix(lime * .49, vec3(.16,.24,.08),lightTheme);
  vec3 color = mix(shadow, lime, smoothstep(.17 + .53 * lightTheme, .94, level + core * .09));
  float alpha = min(1., (core + .22 * halo) * (level * 1.38 + heat * .55));
  gl_FragColor = vec4(color, alpha);
}`;

// Stratification gives even coverage without a visible grid. Seeds are stable
// across frames; only the moving reference and the pointer change their light.
function makeField(columns: number, rows: number) {
  const seeds = new Float32Array(columns * rows * 4);
  let state = 17;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const i = (row * columns + col) * 4;
      seeds[i] = (col + random()) / columns;
      seeds[i + 1] = (row + random()) / rows;
      seeds[i + 2] = random();
      seeds[i + 3] = random();
    }
  }
  return seeds;
}

export default function ParticleHero() {
  const ref = useRef<HTMLCanvasElement>(null);
  const mediaRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest('section');
    const player = mediaRef.current;
    if (!canvas || !hero || !player) return;
    const video = player;
    const gl = canvas.getContext('webgl', {
      alpha: true, premultipliedAlpha: true, antialias: false, depth: false,
      preserveDrawingBuffer: true,
    });
    if (!gl || !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return;
    const program = gl.createProgram();
    if (!program) return;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) { gl.deleteProgram(program); return; }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
    gl.useProgram(program);
    const particles = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, particles);
    const seed = gl.getAttribLocation(program, 'seed');
    gl.enableVertexAttribArray(seed);
    gl.vertexAttribPointer(seed, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const viewport = uniform('viewport'), frameWidth = uniform('frameWidth'), cursor = uniform('pointer');
    const spacing = uniform('pitch'), pixelRatio = uniform('pixelRatio'), travel = uniform('travel');
    const journey = uniform('journey');
    gsap.registerPlugin(ScrollTrigger);
    const passage = ScrollTrigger.create({trigger: hero, start: 'top top', end: 'bottom top'});
    const heat = uniform('energy'), theme = uniform('lightTheme');
    const hex = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--lime').trim().slice(1),16);
    gl.uniform3f(uniform('lime'), (hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false, dirty = true;
    let count = 0, distanceTime = 0, previousTime = 0;
    let raf = 0, videoFrame = 0, pointerX = -999, pointerY = -999, lastMove = -Infinity;
    const active = () => visible && !document.hidden && !reduced.matches && !disposed;
    const frameEvents = typeof video.requestVideoFrameCallback === 'function';

    const queueDraw = () => { if (!raf && active()) raf = requestAnimationFrame(draw); };
    function draw(now: number) {
      raf = 0;
      if (!active()) { sync(); return; }
      if (video.readyState < 2) return;
      if (dirty || !frameEvents) {
        gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGB, gl!.RGB, gl!.UNSIGNED_BYTE, video);
        dirty = false;
      }
      const energy = Math.max(0, 1 - (now - lastMove) / 460);
      const current = video.currentTime;
      const dt = current - previousTime;
      distanceTime += dt >= 0 ? dt : Math.max(0, dt + (video.duration || 0));
      previousTime = current;
      gl!.uniform1f(travel, distanceTime + passage.progress * 8);
      gl!.uniform1f(journey, passage.progress);
      gl!.uniform1f(heat, energy * energy);
      gl!.uniform2f(cursor, pointerX, pointerY);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.POINTS, 0, count);
      if (!canvas!.dataset.ready) canvas!.dataset.ready = 'true';
      if (energy > 0 || !video.paused) queueDraw();
    }
    function onVideoFrame() {
      videoFrame = 0;
      if (!active()) { sync(); return; }
      dirty = true;
      queueDraw();
      videoFrame = video.requestVideoFrameCallback(onVideoFrame);
    }
    function sync() {
      if (!active()) {
        video.pause();
        cancelAnimationFrame(raf); raf = 0;
        if (videoFrame) video.cancelVideoFrameCallback(videoFrame);
        videoFrame = 0; lastMove = -Infinity;
        if (reduced.matches) delete canvas!.dataset.ready;
        return;
      }
      if (!video.src) video.src = '/assets/black-hole-flow.webm';
      if (frameEvents && !videoFrame) videoFrame = video.requestVideoFrameCallback(onVideoFrame);
      if (video.paused) void video.play().catch(() => { if (active() && video.paused) delete canvas!.dataset.ready; });
      dirty = true;
      queueDraw();
    }
    const resize = new ResizeObserver(() => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const pitch = Math.max(2.8, Math.sqrt((w + 80) * h / 140000));
      const field = makeField(Math.ceil((w + 80) / pitch), Math.ceil(h / pitch));
      count = field.length / 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, particles);
      gl.bufferData(gl.ARRAY_BUFFER, field, gl.STATIC_DRAW);
      gl.uniform1f(spacing, pitch);
      gl.uniform1f(pixelRatio, dpr);
      gl.uniform2f(viewport, w, h);
      gl.uniform1f(frameWidth, .86 * w / Math.max(w, 1.5 * h));
      queueDraw();
    });
    const setTheme = () => {
      gl.uniform1f(theme, Number(document.documentElement.dataset.theme === 'light'));
      queueDraw();
    };
    const move = (event: PointerEvent) => {
      if (!active()) return;
      const rect = canvas.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      lastMove = performance.now();
      queueDraw();
    };
    const showPoster = () => {
      disposed = true;
      sync();
      delete canvas.dataset.ready;
    };
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const colors = new MutationObserver(setTheme);
    colors.observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
    setTheme();
    resize.observe(canvas); seen.observe(hero);
    video.addEventListener('loadeddata', queueDraw);
    video.addEventListener('error', showPoster);
    canvas.addEventListener('webglcontextlost', showPoster);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerdown', move);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true; sync();
      resize.disconnect(); seen.disconnect(); colors.disconnect();
      passage.kill();
      hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerdown', move);
      reduced.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync);
      video.removeEventListener('loadeddata', queueDraw);
      video.removeEventListener('error', showPoster);
      canvas.removeEventListener('webglcontextlost', showPoster);
      video.removeAttribute('src'); video.load();
      gl.deleteTexture(texture); gl.deleteBuffer(particles); gl.deleteProgram(program);
    };
  }, []);
  return <div className="hero-art" aria-hidden="true"><video ref={mediaRef} loop muted playsInline preload="none" /><canvas id="sand" ref={ref} /></div>;
}
