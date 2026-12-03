'use client';

import { useSyncExternalStore, type ImgHTMLAttributes } from 'react';

function subscribeToTheme(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

const currentTheme = () => document.documentElement.dataset.theme;
const initialTheme = () => undefined;

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  alt: string;
  product: { image: string; lightImage: string; imageWidth: number; imageHeight: number };
};

export default function ProductScreen({ product, alt, ...props }: Props) {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, initialTheme);
  const lightMedia = theme ? (theme === 'light' ? 'all' : 'not all') : '(prefers-color-scheme: light)';
  return <picture>
    <source media={lightMedia} srcSet={product.lightImage} />
    <img width={product.imageWidth} height={product.imageHeight} {...props} src={product.image} alt={alt} />
  </picture>;
}
