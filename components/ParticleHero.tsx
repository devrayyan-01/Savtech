'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Each particle keeps its original place in the accretion disk. The vertex shader
// evaluates drift and the short pointer trail without moving buffers each frame.
const trailSamples = 9;
const vertexSource = `
attribute vec4 grain;
uniform vec2 size;
uniform float time, density, lightMode, still, journey;
uniform vec4 brush[${trailSamples}];
uniform vec2 starts[${trailSamples}];
uniform vec3 hoverPoint;
uniform vec3 lime;
varying vec3 tint;
varying float opacity;
varying float softCore;
float strokeEnvelope(float age){
  return smoothstep(0.,.12,age)*(1.-smoothstep(.12,.50,age));
}
vec2 offsetFromStroke(vec2 position, vec2 start, vec2 stroke){
  float along=clamp(dot(position-start,stroke)/max(dot(stroke,stroke),.01),0.,1.);
  return position-start-along*stroke;
}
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
  vec2 grainBias = vec2(cos(seed*39.),sin(seed*39.));
  float radius = clamp(size.x * .085, 56., 89.);
  float sigma = radius * .39;
  float influence = smoothstep(0.,1.,hoverPoint.z) * exp(-dot(offset,offset) / (2.*sigma*sigma));
  float heat = influence * .32;
  vec2 normal = offset * inversesqrt(dot(offset,offset)+25.);
  vec2 spread = (offset*(.60+.12*seed) + 8.*normal) * influence;
  spread += vec2(-normal.y,normal.x)*sin(phase + time*2.)*1.6*influence;
  vec2 impulse = vec2(0.);
  float weight = 0., trail = 0.;
  for(int i=0;i<${trailSamples};i++){
    float age = max(0., time - brush[i].z);
    if(age >= .50) continue;
    vec2 stroke = brush[i].xy - starts[i];
    vec2 delta = offsetFromStroke(home,starts[i],stroke);
    float speed = brush[i].w;
    // Overlap the rise of each stroke with the release of its predecessor.
    float envelope = strokeEnvelope(age);
    float reach = (1.-smoothstep(0.,radius*(.86+.14*speed),length(delta))) * envelope;
    if(reach>.001){
      heat=max(heat,reach*.48);
      // Separate both banks of the stroke. Vary the trajectories continuously
      // through the centre so grains do not collect on a sharp circular rim.
      vec2 away = delta + grainBias * 2.5;
      vec2 outward = away / sqrt(dot(away,away) + 225.);
      vec2 sweep=stroke/max(1.,length(stroke));
      float mobility=.80+.40*seed;
      impulse += (sweep*(9.+14.*speed) + outward*(11.+15.*speed) + grainBias)
                 * mobility * reach;
      weight+=reach;
      trail=max(trail,reach);
    }
  }
  heat *= 1.-still;
  vec2 pos=home+(spread+impulse/max(weight,.001)*trail)*(1.-still);
  gl_Position=vec4((pos/size*2.-1.)*vec2(1.,-1.),0.,1.);
  float shoulder = (1.-smoothstep(.42,.54,grain.x))*(1.-smoothstep(.41,.57,grain.y))
                 * smoothstep(.28,.85,brightness);
  float diameter = (.67+1.25*brightness+.62*seed)*(1.-.27*shoulder);
  gl_PointSize=density*clamp(diameter*(width/990.)*(1.+.13*lightMode)+heat*.28,.8,5.);
  softCore = mix(.32,.08,shoulder);
  float level = min(1.,sqrt(brightness)*(.86+.24*seed)+heat*.6);
  vec3 night = mix(lime*.49,lime,smoothstep(.17,.94,level+.08));
  // On ivory, shaded grains describe the disk and isolated flecks catch the lime light.
  float glint = smoothstep(.72,.96,seed)*smoothstep(.48,.92,level);
  vec3 daylight = mix(lime*(.18+.16*level)*(1.-.2*shoulder),lime,max(glint,.6*heat));
  tint = mix(night,daylight,lightMode);
  float edge = smoothstep(0.,.10,grain.x)*smoothstep(0.,.10,1.-grain.x);
  edge *= smoothstep(0.,.075,grain.y)*smoothstep(0.,.075,1.-grain.y);
  float fringe = smoothstep(.035,.33,brightness);
  float opening = smoothstep(2.,11.,length(pos-hoverPoint.xy));
  float cleared = (1.-opening)*hoverPoint.z;
  // Measure the trail after displacement, including grains swept into its path.
  if(trail>0.){
    for(int i=0;i<${trailSamples};i++){
      float age=time-brush[i].z;
      if(age>=.50) continue;
      float strength=strokeEnvelope(age);
      float distanceToPath=length(offsetFromStroke(pos,starts[i],brush[i].xy-starts[i]));
      float halfWidth=(6.+3.*brush[i].w)*strength;
      cleared=max(cleared,strength*(1.-smoothstep(halfWidth,halfWidth+4.,distanceToPath)));
    }
  }
  opacity=min(.98,.18+.78*sqrt(brightness)+heat*.65)*edge*fringe*(1.+.42*lightMode*shoulder)
        * (1.-cleared*(1.-still));
}`;
const fragmentSource = `
precision mediump float;
varying vec3 tint;
varying float opacity;
varying float softCore;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  gl_FragColor=vec4(tint,opacity*(1.-smoothstep(softCore,1.,r)));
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
  // Measure broad bands separately from individual bright flecks. Enlarge
  // the grain spacing only where a sustained highlight fills the upper arc.
  const bands=document.createElement('canvas');
  bands.width=48; bands.height=Math.round(48*sample.height/sample.width);
  const bandContext=bands.getContext('2d')!;
  bandContext.imageSmoothingQuality='high';
  bandContext.drawImage(sample,0,0,bands.width,bands.height);
  ctx.drawImage(bands,0,0,sample.width,sample.height);
  const localTone=ctx.getImageData(0,0,sample.width,sample.height).data;
  const points:number[]=[];
  let state=7;
  const random=()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  };
  // Random, minimum-distance samples keep the crest granular at high density.
  // The spatial grid is only a neighbour lookup; particle positions are continuous.
  const spacing=1.36, columns=Math.ceil(sample.width/spacing), rows=Math.ceil(sample.height/spacing);
  const cells=new Int32Array(columns*rows).fill(-1);
  const exclusion=new Float32Array(columns*rows);
  const candidates=Math.ceil(sample.width*sample.height/.92);
  for(let i=0;i<candidates;i++){
    const x=random(), y=random(), seed=random();
    const px=x*sample.width, py=y*sample.height;
    const pixel=Math.floor(py)*sample.width+Math.floor(px);
    const intensity=pixels[pixel*4+1]/255;
    // Thin dim regions continuously so the ring dissolves into space.
    const coverage=Math.min(1,intensity/.27);
    if(random()>=coverage*coverage*(3-2*coverage)) continue;
    const col=Math.floor(px/spacing), row=Math.floor(py/spacing);
    if(cells[row*columns+col]>=0) continue;
    const upperArc=Math.min(1,Math.max(0,(.58-y)/.16));
    const highlight=Math.min(1,Math.max(0,(localTone[pixel*4+1]-85)/160));
    const separation=spacing*(1+.58*upperArc*highlight);
    let clear=true;
    for(let r=Math.max(0,row-2);clear&&r<=Math.min(rows-1,row+2);r++){
      for(let c=Math.max(0,col-2);c<=Math.min(columns-1,col+2);c++){
        const cell=r*columns+c, n=cells[cell];
        if(n<0) continue;
        const dx=px-points[n]*sample.width, dy=py-points[n+1]*sample.height;
        const gap=Math.max(separation,exclusion[cell]);
        if(dx*dx+dy*dy<gap*gap){clear=false;break;}
      }
    }
    if(clear){
      cells[row*columns+col]=points.length;
      exclusion[row*columns+col]=separation;
      points.push(x,y,intensity,seed);
    }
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
    const brush=new Float32Array(trailSamples*4), starts=new Float32Array(trailSamples*2);
    for(let i=0;i<trailSamples;i++) brush[i*4+2]=-100;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    gsap.registerPlugin(ScrollTrigger);
    const passage=ScrollTrigger.create({trigger:hero,start:'top top',end:'bottom top'});
    const journey=uniform('journey');
    const hoverPoint=uniform('hoverPoint');
    let pointerX=-1000, pointerY=-1000, hoverStrength=0, hovering=false, lastFrame=0;
    let count=0, frame=0, visible=false, cursor=0;
    let targetX=pointerX, targetY=pointerY, waveTime=0, lastStroke=0;
    let clientX=0, clientY=0;
    let strokeX=pointerX, strokeY=pointerY;
    const draw=(ms:number)=>{
      frame=0;
      if(!count || !visible || document.hidden) return;

      const dt=Math.min(.08,Math.max(0,(ms-lastFrame)/1000));
      lastFrame=ms;
      waveTime+=dt;
      gl.uniform1f(clock,reduced.matches?0:waveTime);
      const follow=1-Math.exp(-dt*30);
      pointerX+=(targetX-pointerX)*follow;
      pointerY+=(targetY-pointerY)*follow;
      const travelled=Math.hypot(pointerX-strokeX,pointerY-strokeY);
      if(hovering && waveTime-lastStroke>=.06 && travelled>.6){
        const speed=Math.min(1,travelled/Math.min(.12,waveTime-lastStroke)/700);
        starts.set([strokeX,strokeY],cursor*2);
        brush.set([pointerX,pointerY,waveTime,speed],cursor*4);
        cursor=(cursor+1)%trailSamples;lastStroke=waveTime;strokeX=pointerX;strokeY=pointerY;
      }
      const target=hovering && !reduced.matches ? 1 : 0;
      hoverStrength+=(target-hoverStrength)*(1.-Math.exp(-dt*(target?13:7)));
      // The held opening stays on the cursor; only the passing stroke trails it.
      gl.uniform3f(hoverPoint,targetX,targetY,hoverStrength);
      gl.uniform1f(journey,reduced.matches?0:passage.progress);
      gl.uniform4fv(brushUniform,brush);gl.uniform2fv(startsUniform,starts);
      gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);
      if(!canvas.dataset.ready) canvas.dataset.ready='true';
      if(!reduced.matches) frame=requestAnimationFrame(draw);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);frame=0;lastFrame=performance.now();
      gl.uniform1f(light,document.documentElement.dataset.theme==='light'?1:0);
      gl.uniform1f(still,reduced.matches?1:0);
      if(visible && !document.hidden && count) frame=requestAnimationFrame(draw);
    };
    const resize=new ResizeObserver(()=>{
      const dpr=Math.min(devicePixelRatio || 1,1.75);
      canvas.width=Math.max(1,Math.round(canvas.clientWidth*dpr));
      canvas.height=Math.max(1,Math.round(canvas.clientHeight*dpr));
      gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(size,canvas.clientWidth,canvas.clientHeight);
      if(hovering) locatePointer();
      gl.uniform1f(density,dpr);sync();
    });
    const theme=new MutationObserver(sync);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    function locatePointer(){
      if(!canvas || !hovering) return;
      const rect=canvas.getBoundingClientRect();
      targetX=clientX-rect.left;targetY=clientY-rect.top;
    }
    function move(event:PointerEvent){
      if(reduced.matches || !visible) return;
      const entering=!hovering;
      clientX=event.clientX;clientY=event.clientY;
      hovering=true;
      locatePointer();
      if(entering){pointerX=strokeX=targetX;pointerY=strokeY=targetY;lastStroke=waveTime;}
    }
    const release=()=>{hovering=false;};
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
    window.addEventListener('blur',release);
    window.addEventListener('scroll',locatePointer,{passive:true});
    reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    const lost=()=>{delete canvas.dataset.ready;cancelAnimationFrame(frame);count=0;};
    canvas.addEventListener('webglcontextlost',lost);
    return ()=>{
      passage.kill();image.onload=null;resize.disconnect();visibility.disconnect();theme.disconnect();cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerdown',move);
      hero.removeEventListener('pointerleave',release);hero.removeEventListener('pointercancel',release);
      hero.removeEventListener('pointerup',touchEnd);
      window.removeEventListener('blur',release);
      window.removeEventListener('scroll',locatePointer);
      reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);
      canvas.removeEventListener('webglcontextlost',lost);gl.deleteBuffer(buffer);gl.deleteProgram(program);
    };
  },[]);
  return <div className="hero-art" aria-hidden="true"><canvas id="sand" ref={ref} /></div>;
}
