'use client';

import { type ImgHTMLAttributes } from 'react';
import styles from './ProductScreen.module.css';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  alt: string;
  product: {
    slug: string; image: string; lightImage?: string; imageWidth: number; imageHeight: number;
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
  return <div className={styles.capture}>
    <ThemedPicture image={product.image} alt={alt} width={product.imageWidth} height={product.imageHeight} {...props} />
  </div>;
}
