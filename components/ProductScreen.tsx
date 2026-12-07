'use client';

import { type ImgHTMLAttributes, useEffect, useRef, useState } from 'react';
import styles from './ProductScreen.module.css';

type ProductImage = { slug: string; name: string; image: string; imageWidth: number; imageHeight: number };
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & { alt: string; product: ProductImage };
type ThemedPictureProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & { image: string; alt: string };

const focusDetails: Record<string, { label: string; className: string }[]> = {
  trivio: [{ label: 'The task board includes client onboarding, website launch and performance work', className: styles.trivio }],
  'sav-live': [
    { label: 'Ayesha asks about order NS-2048. Rayyan replies that it was dispatched and the tracking details were sent.', className: styles.savConversation },
    { label: 'The conversation is assigned to Rayyan Khan, with its active status and website channel', className: styles.savHandoff },
  ],
  erp: [{ label: 'The financial dashboard shows Rs 7,490 income, Rs 4,885 expenses and Rs 2,605 profit this year', className: styles.erp }],
  vision: [{ label: 'Main entrance camera with a detected person and phone', className: styles.vision }],
  'candidate-sourcing': [
    { label: 'Frontend engineering shortlist and candidate queue', className: styles.candidateQueue },
    { label: 'Nora Vale’s candidate brief and why her profile matched', className: styles.candidateBrief },
  ],
  'backlink-automation': [{ label: 'The publisher pipeline lists publications and their editorial focus', className: styles.backlink }],
};

export function ThemedPicture({ image, alt, ...props }: ThemedPictureProps) {
  return <picture><img {...props} src={image} alt={alt} /></picture>;
}

export default function ProductScreen({ product, alt, ...props }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [scale, setScale] = useState(1);
  const [fitScale, setFitScale] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [detailIndex, setDetailIndex] = useState(0);
  const details = focusDetails[product.slug] ?? [];
  const selectedDetail = details[detailIndex] ?? details[0];

  const fit = () => {
    const pane = viewport.current;
    if (!pane) return;
    const next = Math.min(1, (pane.clientWidth - 24) / product.imageWidth, (pane.clientHeight - 24) / product.imageHeight);
    setFitScale(next);
    setScale(next);
    pane.scrollTo(0, 0);
  };

  useEffect(() => {
    const pane = viewport.current;
    if (!pane) return;
    const observer = new ResizeObserver(() => {
      if (dialog.current?.open && scale === fitScale) fit();
    });
    observer.observe(pane);
    return () => observer.disconnect();
  // Keep the fit view responsive without replacing a chosen zoom.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.imageWidth, product.imageHeight, scale, fitScale]);

  const zoomTo = (next: number) => {
    const pane = viewport.current;
    if (!pane) return;
    const target = Math.max(fitScale, Math.min(2, next));
    const centerX = (pane.scrollLeft + pane.clientWidth / 2) / scale;
    const centerY = (pane.scrollTop + pane.clientHeight / 2) / scale;
    setScale(target);
    requestAnimationFrame(() => pane.scrollTo(centerX * target - pane.clientWidth / 2, centerY * target - pane.clientHeight / 2));
  };

  const open = () => { dialog.current?.showModal(); requestAnimationFrame(fit); };
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !viewport.current) return;
    drag.current = { x: event.clientX, y: event.clientY, left: viewport.current.scrollLeft, top: viewport.current.scrollTop };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !viewport.current) return;
    viewport.current.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
    viewport.current.scrollTop = drag.current.top - (event.clientY - drag.current.y);
  };
  const stopDrag = () => { drag.current = null; setDragging(false); };

  return <>
    <div className={styles.capture}>
      <a ref={trigger} className={styles.previewLink} href={product.image} aria-label={`View ${product.name} full size`} aria-haspopup="dialog" onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open();
      }}>
        <ThemedPicture image={product.image} alt={alt} width={product.imageWidth} height={product.imageHeight} {...props} />
      </a>
    </div>
    <div className={styles.mobileDetails} aria-label={`${product.name} dashboard details`}>
      {details.length > 1 && <div className={styles.detailChoices} aria-label="Choose dashboard detail">
        {details.map((detail, index) => <button key={detail.className} type="button" aria-pressed={detailIndex === index} onClick={() => setDetailIndex(index)}>{product.slug === 'sav-live' ? (index ? 'Agent handoff' : 'Conversation') : (index ? 'Why matched' : 'Shortlist')}</button>)}
      </div>}
      {selectedDetail && <figure className={styles.detailFigure}>
        <div className={`${styles.detailCrop} ${selectedDetail.className}`}><img src={product.image} alt={selectedDetail.label} width={product.imageWidth} height={product.imageHeight} loading="lazy" /></div>
        <figcaption>{selectedDetail.label}</figcaption>
      </figure>}
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-label={`${product.name} dashboard viewer`} onClose={() => trigger.current?.focus()} onKeyDown={event => {
      if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomTo(scale * 1.25); }
      if (event.key === '-') { event.preventDefault(); zoomTo(scale / 1.25); }
      if (event.key === '0') { event.preventDefault(); fit(); }
    }} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className={styles.viewer}>
        <div className={styles.toolbar}>
          <strong>{product.name} dashboard</strong>
          <div className={styles.controls} aria-label="Image zoom controls">
            <button type="button" onClick={() => zoomTo(scale / 1.25)} disabled={scale <= fitScale + .001} aria-label="Zoom out">−</button>
            <button type="button" onClick={fit} aria-label="Fit image to window">Fit</button>
            <button type="button" onClick={() => zoomTo(1)} aria-label="View at original resolution">100%</button>
            <button type="button" onClick={() => zoomTo(scale * 1.25)} disabled={scale >= 1.999} aria-label="Zoom in">+</button>
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Close dashboard viewer">Close</button>
          </div>
        </div>
        <div ref={viewport} className={`${styles.viewport} ${dragging ? styles.dragging : ''}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={stopDrag} onPointerCancel={stopDrag}>
          <img src={product.image} alt={alt} width={product.imageWidth} height={product.imageHeight} style={{ width: product.imageWidth * scale, height: product.imageHeight * scale }} draggable={false} />
        </div>
        <p className={styles.hint}>Drag or scroll to pan. Use the controls to zoom. Escape closes the viewer.</p>
      </div>
    </dialog>
  </>;
}
