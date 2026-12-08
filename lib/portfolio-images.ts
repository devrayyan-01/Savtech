export const coverSizes = '(max-width: 46rem) 85vw, min(66vw, 88rem)';

export type CoverSource = { image: string; imageWidth: number };

export type PortfolioSlide = CoverSource & { id: string; title: string; href: string; alt: string; service: string };

export function portfolioImageSources(entry: CoverSource) {
  const file = entry.image.split('/').pop();
  return `/assets/walls/${file} 480w, /assets/covers/${file} 896w, /assets/gallery/${file} 1120w, ${entry.image} ${entry.imageWidth}w`;
}

export function canWarmPortfolio() {
  const network = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
  return !network?.saveData && !/2g/.test(network?.effectiveType ?? '');
}

export function warmCover(entry: CoverSource, priority: 'auto' | 'low') {
  const cover = new Image();
  cover.fetchPriority = priority;
  cover.sizes = coverSizes;
  cover.srcset = portfolioImageSources(entry);
  cover.src = entry.image;
  void cover.decode().catch(() => {});
  return cover;
}
