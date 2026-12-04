import { useEffect, useId, useRef } from 'react';
import type { PortfolioEntry } from '../../lib/portfolio';
import styles from './portfolio.module.css';

export default function PreviewWall({ entry, side }: { entry: PortfolioEntry; side: 'left' | 'right' }) {
  const id = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const left = side === 'left';

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const context = element.getContext('2d');
    if (!context) return;
    const image = new Image();
    let disposed = false;
    function draw() {
      if (disposed || !element || !context || !image.naturalWidth) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(element.clientWidth * scale);
      const height = Math.round(element.clientHeight * scale);
      if (!width || !height) return;
      element.width = width;
      element.height = height;
      const crop = Math.min(image.naturalWidth / width, image.naturalHeight / height);
      const sx = (image.naturalWidth - crop * width) / 2;
      const sy = (image.naturalHeight - crop * height) / 2;
      // Render once per size. Each pixel column follows the curvature of the wall.
      for (let x = 0; x < width; x++) {
        const depth = left ? x / width : 1 - x / width;
        const inset = height * .30 * depth * depth * (3 - 2 * depth);
        context.drawImage(image, sx + x * crop, sy, crop, crop * height,
          x, inset - height * .025, 1, height * 1.05 - 2 * inset);
      }
    }
    image.onload = draw;
    image.src = entry.image;
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    return () => { disposed = true; image.onload = null; resize.disconnect(); };
  }, [entry.image, left]);

  return <div className={left ? styles.leftWall : styles.rightWall} aria-hidden="true"
    style={{clipPath:`url(#${id})`}}>
    <svg width="0" height="0" focusable="false">
      <defs><clipPath id={id} clipPathUnits="objectBoundingBox">
        <path d={left ? 'M0 0 C.35 0 .55 .31 1 .31 V.69 C.55 .69 .35 1 0 1Z'
          : 'M1 0 C.65 0 .45 .31 0 .31 V.69 C.45 .69 .65 1 1 1Z'}/>
      </clipPath></defs>
    </svg>
    <img src={entry.image} alt="" draggable="false"/>
    <canvas ref={canvas}/>
  </div>;
}
