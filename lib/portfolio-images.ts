export const coverSizes = '(max-width: 42rem) 90vw, (max-width: 63.999rem) 44vw, (prefers-reduced-motion: reduce) 44vw, (pointer: coarse) 44vw, 24vw';

export type CoverSource = { image: string; imageWidth: number };

export type PortfolioSlide = CoverSource & { id: string; title: string; href: string; alt: string; service: string };

export function portfolioImageSources(entry: CoverSource) {
  const file = entry.image.split('/').pop();
  return `/assets/walls/${file} 480w, /assets/covers/${file} 896w, /assets/gallery/${file} 1120w, ${entry.image} ${entry.imageWidth}w`;
}
