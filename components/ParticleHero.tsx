'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Each particle keeps its original place in the accretion disk. The vertex shader
// evaluates drift and the short pointer trail without moving buffers each frame.
const vertexSource = `
attribute vec4 grain;
uniform vec2 size;
uniform float time, density, lightMode, still, journey;
uniform vec4 brush[6];
uniform vec2 starts[6];
uniform vec3 hoverPoint;
uniform vec3 lime;
varying vec3 tint;
varying float opacity;
void main(){
  float width = max(.90 * size.x, min(1.65 * size.y, 1.65 * size.x));
  vec2 extent = vec2(width, min(size.y * 1.08, width * .62));
  vec2 home = (grain.xy - .5) * extent;
  float tilt = -.075 * journey;
  home = mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt)) * home;
  home += size * vec2(.5,.51 - .055 * journey);
  float brightness = grain.z, seed = grain.w;
  vec2 radial = home - size * vec2(.50,.51);
  vec2 tangent = normalize(vec2(-radial.y,radial.x) + .001);
  // Neighbours share the wave phase so the whole dust band floats together.
  float phase = grain.x * 7.8 + grain.y * 1.7 - time * .83;
  float amplitude = clamp(extent.y * .029, 6., 18.);
  vec2 drift = vec2(4.5 * cos(phase), amplitude * sin(phase));
  drift += tangent * (4. * sin(phase * .7 + grain.y * 3.));
  home += drift * (1.-still);
  vec2 offset = home - hoverPoint.xy;
  float radius = length(offset);
  vec2 grainBias = vec2(cos(seed*39.),sin(seed*39.));
  float heat = hoverPoint.z * (1.-smoothstep(0.,83.,radius));
  vec2 impulse = heat * (offset / max(radius,1.) * (18.+32.*seed) + grainBias*5.);
  float weight = heat;
  for(int i=0;i<6;i++){
    float age = max(0., time - brush[i].z);
    vec2 stroke = brush[i].xy - starts[i];
    float along = clamp(dot(home-starts[i],stroke)/max(dot(stroke,stroke),.01),0.,1.);
    vec2 delta = home - starts[i] - along*stroke;
    float speed = brush[i].w;
    float reach = (1.-smoothstep(4.,64.+speed*36.,length(delta))) * exp(-4.4*age);
    if(reach>.001){
      heat=max(heat,reach);
      vec2 outward=normalize(delta + grainBias + .001);
      vec2 sweep=stroke/max(1.,length(stroke));
      impulse+=(outward*(18.+32.*seed)+sweep*(7.+14.*speed)+grainBias*5.)*reach;
      weight+=reach;
    }
  }
  heat *= 1.-still;
  vec2 pos=home+impulse/max(weight,.001)*heat*(1.-still);
  gl_Position=vec4((pos/size*2.-1.)*vec2(1.,-1.),0.,1.);
  gl_PointSize=density*clamp((.67+1.25*brightness+.62*seed)*(width/990.)+heat*1.35,.8,5.);
  float level = min(1.,sqrt(brightness)*(.86+.24*seed)+heat*.6);
  vec3 shadow = mix(lime*.49,vec3(.16,.24,.08),lightMode);
  tint = mix(shadow,lime,smoothstep(.17+.53*lightMode,.94,level+.08));
  float edge = smoothstep(0.,.10,grain.x)*smoothstep(0.,.10,1.-grain.x);
  edge *= smoothstep(0.,.075,grain.y)*smoothstep(0.,.075,1.-grain.y);
  opacity=min(.98,.18+.78*sqrt(brightness)+heat*.65)*edge;
}`;
const fragmentSource = `
precision mediump float;
varying vec3 tint;
varying float opacity;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  gl_FragColor=vec4(tint,opacity*(1.-smoothstep(.32,1.,r)));
}`;

function makeProgram(gl:WebGLRenderingContext) {
  const program=gl.createProgram();
  if(!program) return null;
  for(const [type, source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]] as const) {
    const shader=gl.createShader(type);
    if(!shader){gl.deleteProgram(program);return null;}
    gl.shaderSource(shader,source); gl.compileShader(shader);
    gl.attachShader(program,shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(gl.getProgramParameter(program,gl.LINK_STATUS)) return program;
  gl.deleteProgram(program); return null;
}

function sampleGrains(image:HTMLImageElement) {
  const sample=document.createElement('canvas');
  sample.width=1200; sample.height=Math.round(sample.width*image.height/image.width);
  const ctx=sample.getContext('2d')!;
  ctx.drawImage(image,0,0,sample.width,sample.height);
  const pixels=ctx.getImageData(0,0,sample.width,sample.height).data;
  const points:number[]=[];
  let state=7;
  const random=()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  };
  // Sample continuous positions independently. Integer offsets left rows of dots
  // in the bright crest, particularly on high-density screens.
  const candidates=Math.ceil(sample.width*sample.height/3.5);
  for(let i=0;i<candidates;i++){
    const x=random(), y=random(), seed=random();
    const pixel=Math.floor(y*sample.height)*sample.width+Math.floor(x*sample.width);
    const intensity=pixels[pixel*4+1]/255;
    if(intensity>.048) points.push(x,y,intensity,seed);
  }
  return new Float32Array(points);
}

export default function ParticleHero() {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current, hero=canvas?.closest('section');
    if(!canvas || !hero) return;
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true});
    if(!gl) return;
    const program=makeProgram(gl);
    if(!program) return;
    const buffer=gl.createBuffer();
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const grain=gl.getAttribLocation(program,'grain');
    gl.enableVertexAttribArray(grain);gl.vertexAttribPointer(grain,4,gl.FLOAT,false,0,0);
    const uniform=(name:string)=>gl.getUniformLocation(program,name);
    const clock=uniform('time'), brushUniform=uniform('brush[0]'), startsUniform=uniform('starts[0]');
    const size=uniform('size'), density=uniform('density'), light=uniform('lightMode'), still=uniform('still');
    const rgb=getComputedStyle(document.documentElement).getPropertyValue('--lime').trim().slice(1);
    gl.uniform3f(uniform('lime'),parseInt(rgb.slice(0,2),16)/255,parseInt(rgb.slice(2,4),16)/255,parseInt(rgb.slice(4,6),16)/255);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const brush=new Float32Array(24), starts=new Float32Array(12);
    for(let i=0;i<6;i++) brush[i*4+2]=-100;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    gsap.registerPlugin(ScrollTrigger);
    const passage=ScrollTrigger.create({trigger:hero,start:'top top',end:'bottom top'});
    const journey=uniform('journey');
    const hoverPoint=uniform('hoverPoint');
    let pointerX=-1000, pointerY=-1000, hoverStrength=0, hovering=false, lastFrame=0;
    let count=0, frame=0, visible=false, cursor=0;
    let previous:{x:number;y:number;time:number}|null=null;
    const draw=(ms:number)=>{
      frame=0;
      if(!count || !visible || document.hidden) return;
      gl.uniform1f(clock,reduced.matches?0:ms/1000);
      const dt=Math.min(.08,Math.max(0,(ms-lastFrame)/1000));
      lastFrame=ms;
      const target=hovering&&!reduced.matches?1:0;
      hoverStrength+=(target-hoverStrength)*(1.-Math.exp(-dt*(target?18:7)));
      gl.uniform3f(hoverPoint,pointerX,pointerY,hoverStrength);
      gl.uniform1f(journey,reduced.matches?0:passage.progress);
      gl.uniform4fv(brushUniform,brush);gl.uniform2fv(startsUniform,starts);
      gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);
      if(!canvas.dataset.ready) canvas.dataset.ready='true';
      if(!reduced.matches) frame=requestAnimationFrame(draw);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);frame=0;
      gl.uniform1f(light,document.documentElement.dataset.theme==='light'?1:0);
      gl.uniform1f(still,reduced.matches?1:0);
      if(visible && !document.hidden && count) frame=requestAnimationFrame(draw);
    };
    const resize=new ResizeObserver(()=>{
      const dpr=Math.min(devicePixelRatio || 1,1.75);
      canvas.width=Math.max(1,Math.round(canvas.clientWidth*dpr));
      canvas.height=Math.max(1,Math.round(canvas.clientHeight*dpr));
      gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(size,canvas.clientWidth,canvas.clientHeight);
      gl.uniform1f(density,dpr);sync();
    });
    const theme=new MutationObserver(sync);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    function move(event:PointerEvent){
      if(!canvas || reduced.matches || !visible) return;
      const rect=canvas.getBoundingClientRect();
      const x=event.clientX-rect.left,y=event.clientY-rect.top,time=performance.now();
      pointerX=x;pointerY=y;hovering=true;
      const from=previous && time-previous.time<150 ? previous : {x,y,time};
      const speed=Math.min(1,Math.hypot(x-from.x,y-from.y)/Math.max(8,time-from.time)/2);
      starts.set([from.x,from.y],cursor*2);brush.set([x,y,time/1000,speed],cursor*4);
      cursor=(cursor+1)%6;previous={x,y,time};
    }
    const release=()=>{previous=null;hovering=false;};
    const touchEnd=(event:PointerEvent)=>{if(event.pointerType!=='mouse') release();};
    const image=new Image();
    image.onload=()=>{
      const points=sampleGrains(image);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
      count=points.length/4;sync();
    };
    image.src='/assets/black-hole.webp';
    resize.observe(canvas);visibility.observe(hero);theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    hero.addEventListener('pointermove',move);hero.addEventListener('pointerdown',move);
    hero.addEventListener('pointerleave',release);hero.addEventListener('pointercancel',release);
    hero.addEventListener('pointerup',touchEnd);
    reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    const lost=()=>{delete canvas.dataset.ready;cancelAnimationFrame(frame);count=0;};
    canvas.addEventListener('webglcontextlost',lost);
    return ()=>{
      passage.kill();image.onload=null;resize.disconnect();visibility.disconnect();theme.disconnect();cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerdown',move);
      hero.removeEventListener('pointerleave',release);hero.removeEventListener('pointercancel',release);
      hero.removeEventListener('pointerup',touchEnd);
      reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);
      canvas.removeEventListener('webglcontextlost',lost);gl.deleteBuffer(buffer);gl.deleteProgram(program);
    };
  },[]);
  return <div className="hero-art" aria-hidden="true"><canvas id="sand" ref={ref} /></div>;
}
