import { useEffect, useId, useRef } from 'react';
import type { PortfolioEntry } from '../../lib/portfolio';
import styles from './portfolio.module.css';

export default function PreviewWall({ entry, side, label }: { entry: PortfolioEntry; side: 'left' | 'right'; label: string }) {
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
        const curve = Math.min(1, depth / .8);
        const inset = height * .31 * curve * curve * (3 - 2 * curve);
        const u = x / width;
        const sample = left ? u * u : 1 - (1 - u) ** 2;
        const sampleWidth = (left ? 2 * u : 2 * (1 - u)) + 1 / width;
        context.drawImage(image, sx + sample * width * crop, sy, sampleWidth * crop, crop * height,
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
        <path d={left ? 'M0 0 C.28 0 .46 .31 .8 .31 H1 V.69 H.8 C.46 .69 .28 1 0 1Z'
          : 'M1 0 C.72 0 .54 .31 .2 .31 H0 V.69 H.2 C.54 .69 .72 1 1 1Z'}/>
      </clipPath></defs>
    </svg>
    <img src={entry.image} alt="" draggable="false"/>
    <canvas ref={canvas}/>
    <span className={styles.wallLabel}>{label}</span>
  </div>;
}
