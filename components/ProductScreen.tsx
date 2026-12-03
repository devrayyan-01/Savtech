'use client';

import { useSyncExternalStore, type ImgHTMLAttributes } from 'react';
import styles from './ProductScreen.module.css';

function subscribeToTheme(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

const currentTheme = () => document.documentElement.dataset.theme;
const initialTheme = () => undefined;

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  alt: string;
  product: {
    slug: string; image: string; lightImage?: string; imageWidth: number; imageHeight: number;
    dashboardData?: { label: string; entries: readonly (readonly [string, string])[] };
  };
};

export default function ProductScreen({ product, alt, ...props }: Props) {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, initialTheme);
  const lightMedia = theme ? (theme === 'light' ? 'all' : 'not all') : '(prefers-color-scheme: light)';
  const picture = <picture>
    {product.lightImage && <source media={lightMedia} srcSet={product.lightImage} />}
    <img width={product.imageWidth} height={product.imageHeight} {...props} src={product.image} alt={alt} />
  </picture>;
  const data = product.dashboardData;
  if (!data) return picture;
  return <div className={styles.frame} data-dashboard={product.slug}>
    {picture}
    <div className={styles.summary}>
      <p>{data.label}</p>
      <dl>{data.entries.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  </div>;
}
