'use client';

import { useEffect, useRef } from 'react';

const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * vec2(.5, -.5) + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D film;
uniform vec2 viewport, framing, pointer;
uniform float energy, lightTheme;
uniform vec3 lime;

float noise(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
void main() {
  vec2 tex = (uv - .5) * framing + .5;
  vec2 delta = uv * viewport - pointer;
  float distanceToPointer = length(delta);
  float near = (1. - smoothstep(0., 98., distanceToPointer)) * energy;
  vec2 cell = floor(tex * vec2(986.,568.) * .62);
  float grain = noise(cell);
  // Displace small groups of grains locally while the source film carries the orbit.
  vec2 scatter = delta / max(1., distanceToPointer) * (4. + grain * 15.);
  scatter += (vec2(grain, noise(cell.yx + 7.)) - .5) * 7.;
  tex -= near * scatter * framing / viewport;
  if (any(lessThan(tex,vec2(0.))) || any(greaterThan(tex,vec2(1.)))) discard;
  float band = texture2D(film, tex).r;
  float intensity = clamp(band * (.90 + .10 * grain) + near * sqrt(band) * .42, 0., 1.);
  vec3 edge = mix(lime * .35, vec3(.19,.28,.09), lightTheme);
  vec3 color = mix(edge, lime, smoothstep(mix(.04,.44,lightTheme), .90, intensity));
  float alpha = smoothstep(.013, .84, intensity);
  gl_FragColor = vec4(color, alpha);
}`;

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
      alpha: true, premultipliedAlpha: false, antialias: false, depth: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return;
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
    const triangle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const viewport = uniform('viewport'), framing = uniform('framing'), cursor = uniform('pointer');
    const heat = uniform('energy'), theme = uniform('lightTheme');
    const hex = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--lime').trim().slice(1),16);
    gl.uniform3f(uniform('lime'), (hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false, dirty = true;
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
      gl!.uniform1f(heat, energy * energy);
      gl!.uniform2f(cursor, pointerX, pointerY);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (!canvas!.dataset.ready) canvas!.dataset.ready = 'true';
      if (energy > 0 || !frameEvents) queueDraw();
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
      const scale = Math.min(w * (w < 600 ? 1.65 : 1) / 986, h / 568);
      gl.uniform2f(viewport, w, h);
      gl.uniform2f(framing, w / (986 * scale), h / (568 * scale));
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
      hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerdown', move);
      reduced.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync);
      video.removeEventListener('loadeddata', queueDraw);
      video.removeEventListener('error', showPoster);
      canvas.removeEventListener('webglcontextlost', showPoster);
      video.removeAttribute('src'); video.load();
      gl.deleteTexture(texture); gl.deleteBuffer(triangle); gl.deleteProgram(program);
    };
  }, []);
  return <div className="hero-art" aria-hidden="true"><video ref={mediaRef} loop muted playsInline preload="none" /><canvas id="sand" ref={ref} /></div>;
}
