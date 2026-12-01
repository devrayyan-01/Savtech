'use client';

import { useEffect, useRef } from 'react';

// Each particle keeps its original place in the accretion disk. The vertex shader
// evaluates drift and the short pointer trail without moving buffers each frame.
const vertexSource = `
attribute vec4 grain;
uniform vec2 size;
uniform float time, density, lightMode, still;
uniform vec4 brush[6];
uniform vec2 starts[6];
uniform vec3 lime;
varying vec3 tint;
varying float opacity;
void main(){
  vec2 home = grain.xy * size;
  float brightness = grain.z, seed = grain.w;
  vec2 radial = home - size * vec2(.50,.51);
  vec2 tangent = normalize(vec2(-radial.y,radial.x) + .001);
  float phase = time * (1.3 + .8 * seed) + seed * 31.;
  float orbitalWave = sin(time * 1.65 + atan(radial.y,radial.x) * 3. + brightness);
  vec2 drift = tangent * (orbitalWave * 7. + sin(phase) * (1.4 + seed * 2.8));
  float heat = 0.;
  vec2 impulse = vec2(0.);
  for(int i=0;i<6;i++){
    float age = max(0., time - brush[i].z);
    vec2 stroke = brush[i].xy - starts[i];
    float along = clamp(dot(home-starts[i],stroke)/max(dot(stroke,stroke),.01),0.,1.);
    vec2 delta = home - starts[i] - along*stroke;
    float speed = brush[i].w;
    float reach = (1.-smoothstep(4.,37.+speed*36.,length(delta))) * exp(-5.4*age);
    if(reach>heat){
      heat=reach;
      vec2 outward=normalize(delta + vec2(cos(seed*39.),sin(seed*39.)) + .001);
      vec2 sweep=stroke/max(1.,length(stroke));
      impulse=(outward*(14.+45.*seed)+sweep*(9.+22.*speed)+tangent*(seed-.5)*17.)*reach;
    }
  }
  heat *= 1.-still;
  vec2 pos=home+(drift+impulse)*(1.-still);
  gl_Position=vec4((pos/size*2.-1.)*vec2(1.,-1.),0.,1.);
  gl_PointSize=density*clamp((.88+1.6*brightness+.35*seed)*(size.x/920.)+heat*4.,1.1,8.);
  vec3 darkInk=mix(vec3(.44,.55,.29),mix(lime,vec3(.96,.98,.90),seed*.85),brightness);
  vec3 dayInk=mix(vec3(.22,.27,.20),vec3(.45,.52,.33),seed);
  tint=mix(mix(darkInk,dayInk,lightMode),lime,smoothstep(.04,.55,heat));
  opacity=min(.98,.15+.79*sqrt(brightness)+heat*.8);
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
  let random=7;
  for(let y=0;y<sample.height;y+=2) for(let x=0;x<sample.width;x+=2){
    random=(Math.imul(random,1664525)+1013904223)>>>0;
    const seed=random/4294967296;
    const px=x+(random&1), py=Math.min(y+((random>>>13)&1),sample.height-1);
    const intensity=pixels[(py*sample.width+px)*4+1]/255;
    if(intensity>.048) points.push(px/sample.width,py/sample.height,intensity,seed);
  }
  return new Float32Array(points);
}

export default function ParticleHero() {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current, hero=canvas?.closest('section');
    if(!canvas || !hero) return;
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false});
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
    let count=0, frame=0, visible=false, cursor=0;
    let previous:{x:number;y:number;time:number}|null=null;
    const draw=(ms:number)=>{
      frame=0;
      if(!count || !visible || document.hidden) return;
      gl.uniform1f(clock,ms/1000);gl.uniform4fv(brushUniform,brush);gl.uniform2fv(startsUniform,starts);
      gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);
      canvas.dataset.ready='true';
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
      const from=previous && time-previous.time<150 ? previous : {x,y,time};
      const speed=Math.min(1,Math.hypot(x-from.x,y-from.y)/Math.max(8,time-from.time)/2);
      starts.set([from.x,from.y],cursor*2);brush.set([x,y,time/1000,speed],cursor*4);
      cursor=(cursor+1)%6;previous={x,y,time};
    }
    const release=()=>{previous=null;};
    const image=new Image();
    image.onload=()=>{
      const points=sampleGrains(image);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
      count=points.length/4;sync();
    };
    image.src='/assets/black-hole.webp';
    resize.observe(canvas);visibility.observe(hero);theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    hero.addEventListener('pointermove',move);hero.addEventListener('pointerdown',move);
    hero.addEventListener('pointerleave',release);hero.addEventListener('pointercancel',release);
    reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    const lost=()=>{delete canvas.dataset.ready;cancelAnimationFrame(frame);count=0;};
    canvas.addEventListener('webglcontextlost',lost);
    return ()=>{
      image.onload=null;resize.disconnect();visibility.disconnect();theme.disconnect();cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerdown',move);
      hero.removeEventListener('pointerleave',release);hero.removeEventListener('pointercancel',release);
      reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);
      canvas.removeEventListener('webglcontextlost',lost);gl.deleteBuffer(buffer);gl.deleteProgram(program);
    };
  },[]);
  return <div className="hero-art" aria-hidden="true"><canvas id="sand" ref={ref} /></div>;
}
