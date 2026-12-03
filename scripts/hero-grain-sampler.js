function sampleGrains(image) {
  const sample=document.createElement('canvas');
  sample.width=1200; sample.height=Math.round(sample.width*image.height/image.width);
  const ctx=sample.getContext('2d');
  ctx.drawImage(image,0,0,sample.width,sample.height);
  const pixels=ctx.getImageData(0,0,sample.width,sample.height).data;
  const soft=document.createElement('canvas');
  soft.width=sample.width;soft.height=sample.height;
  const softContext=soft.getContext('2d');
  softContext.filter='blur(4px)';
  softContext.drawImage(sample,0,0);
  const localLight=softContext.getImageData(0,0,soft.width,soft.height).data;
  const points=[];
  let state=7;
  const random=()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  };
  // Random, minimum-distance samples keep the crest granular at high density.
  // The spatial grid is only a neighbour lookup; particle positions are continuous.
  const spacing=1.42, columns=Math.ceil(sample.width/spacing), rows=Math.ceil(sample.height/spacing);
  const cells=new Int32Array(columns*rows).fill(-1);
  const candidates=Math.ceil(sample.width*sample.height/.92);
  for(let i=0;i<candidates;i++){
    const x=random(), y=random(), seed=random();
    const px=x*sample.width, py=y*sample.height;
    const pixel=Math.floor(py)*sample.width+Math.floor(px);
    // The source is lit from the left. Its local intensity sets each grain's
    // exposure and leaves the space between the curved bands transparent.
    // The source is nearly white on the upper-left shoulder. Ease its
    // sampling there so the strands stay individually visible at hero size.
    const shoulder=Math.max(0,1-Math.abs(x-.30)/.32)*Math.max(0,1-Math.abs(y-.20)/.30);
    const sourceLight=pixels[pixel*4+1]/255;
    const intensity=sourceLight*(1-.18*shoulder);
    const strand=Math.min(1,Math.max(0,sourceLight-localLight[pixel*4+1]/255)/.15);
    // Thin dim regions continuously so the ring dissolves into space.
    const coverage=Math.min(1,intensity/.27)*(1-shoulder*(.12+.45*(1-strand)));
    if(random()>=coverage*coverage*(3-2*coverage)) continue;
    const col=Math.floor(px/spacing), row=Math.floor(py/spacing);
    if(cells[row*columns+col]>=0) continue;
    let clear=true;
    for(let r=Math.max(0,row-2);clear&&r<=Math.min(rows-1,row+2);r++){
      for(let c=Math.max(0,col-2);c<=Math.min(columns-1,col+2);c++){
        const cell=r*columns+c, n=cells[cell];
        if(n<0) continue;
        const dx=px-points[n]*sample.width, dy=py-points[n+1]*sample.height;
        if(dx*dx+dy*dy<spacing*spacing){clear=false;break;}
      }
    }
    if(clear){
      cells[row*columns+col]=points.length;
      points.push(x,y,intensity,seed);
    }
  }
  return new Float32Array(points);
}
