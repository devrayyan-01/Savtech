import { useEffect, useId, useRef } from 'react';
import type { PortfolioSlide } from '../../lib/portfolio-images';
import styles from './portfolio.module.css';

export default function PreviewWall({ entry, side, label }: { entry: PortfolioSlide; side: 'left' | 'right'; label: string }) {
  const id = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const left = side === 'left';
  const preview = '/assets/walls/' + entry.image.split('/').pop();

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const context = element.getContext('2d');
    if (!context) return;
    const image = new Image();
    let disposed = false;
    let lastWidth = 0, lastHeight = 0;
    function draw() {
      if (disposed || !element || !context || !image.naturalWidth) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.round(element.clientWidth * scale);
      const height = Math.round(element.clientHeight * scale);
      if (!width || !height || (width === lastWidth && height === lastHeight)) return;
      lastWidth = width;
      lastHeight = height;
      element.width = width;
      element.height = height;
      const crop = Math.min(image.naturalWidth / width, image.naturalHeight / height);
      const sx = (image.naturalWidth - crop * width) / 2;
      const sy = (image.naturalHeight - crop * height) / 2;
      // Sample the curve in strips from the decorative thumbnail.
      const step = Math.max(1, Math.ceil(width / 128));
      for (let x = 0; x < width; x += step) {
        const depth = left ? x / width : 1 - x / width;
        const curve = Math.min(1, depth / .8);
        const inset = height * .31 * curve * curve * (3 - 2 * curve);
        const u = x / width;
        const sample = left ? u * u : 1 - (1 - u) ** 2;
        const end = Math.min(1, (x + step) / width);
        const sampleEnd = left ? end * end : 1 - (1 - end) ** 2;
        context.drawImage(image, sx + sample * width * crop, sy, (sampleEnd - sample) * width * crop, crop * height,
          x, inset - height * .025, step, height * 1.05 - 2 * inset);
      }
    }
    image.onload = draw;
    image.src = preview;
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    return () => { disposed = true; image.onload = null; resize.disconnect(); };
  }, [preview, left]);

  return <div className={left ? styles.leftWall : styles.rightWall} aria-hidden="true"
    style={{clipPath:`url(#${id})`}}>
    <svg width="0" height="0" focusable="false">
      <defs><clipPath id={id} clipPathUnits="objectBoundingBox">
        <path d={left ? 'M0 0 C.28 0 .46 .31 .8 .31 H1 V.69 H.8 C.46 .69 .28 1 0 1Z'
          : 'M1 0 C.72 0 .54 .31 .2 .31 H0 V.69 H.2 C.54 .69 .72 1 1 1Z'}/>
      </clipPath></defs>
    </svg>
    <img src={preview} decoding="async" alt="" draggable="false"/>
    <canvas ref={canvas}/>
    <span className={styles.wallLabel}>{label}</span>
  </div>;
}
