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

type ThemedPictureProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  image: string;
  lightImage?: string;
  alt: string;
};

export function ThemedPicture({ image, lightImage, alt, ...props }: ThemedPictureProps) {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, initialTheme);
  const lightMedia = theme ? (theme === 'light' ? 'all' : 'not all') : '(prefers-color-scheme: light)';
  return <picture>
    {lightImage && <source media={lightMedia} srcSet={lightImage} />}
    <img {...props} src={image} alt={alt} />
  </picture>;
}

export default function ProductScreen({ product, alt, ...props }: Props) {
  const picture = <ThemedPicture image={product.image} lightImage={product.lightImage} alt={alt}
    width={product.imageWidth} height={product.imageHeight} {...props} />;
  const data = product.dashboardData;
  if (!data) return <div className={styles.capture}>{picture}</div>;
  return <div className={styles.frame} data-dashboard={product.slug}>
    {picture}
    <div className={styles.summary}>
      <p>{data.label}</p>
      <dl>{data.entries.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  </div>;
}
