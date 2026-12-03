'use client';

import { type ImgHTMLAttributes } from 'react';
import styles from './ProductScreen.module.css';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  alt: string;
  product: {
    slug: string; image: string; lightImage?: string; imageWidth: number; imageHeight: number;
    dashboardData?: { label: string; entries: readonly (readonly [string, string])[] };
  };
};

type ThemedPictureProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  image: string;
  alt: string;
};

export function ThemedPicture({ image, alt, ...props }: ThemedPictureProps) {
  return <picture><img {...props} src={image} alt={alt} /></picture>;
}

export default function ProductScreen({ product, alt, ...props }: Props) {
  const picture = <ThemedPicture image={product.image} alt={alt}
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
