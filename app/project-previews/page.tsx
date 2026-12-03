import type { Metadata } from 'next';
import { products } from '../../lib/catalog';
import styles from './preview.module.css';

export const metadata: Metadata = {
  title: 'Dashboard artwork and scroll reveals',
  robots: { index: false, follow: false },
};

export default function ProjectPreviews() {
  return <main id="main" className={styles.review}>
    <header>
      <a href="/#work">Watch the scroll reveal ↗</a>
      <h1>Dashboard artwork</h1>
      <p>Open any image at full size. Each sequence shows the product title, the reveal in motion, and the dashboard in place.</p>
    </header>
    {products.map(product => {
      const variants = 'lightImage' in product
        ? [['Dark dashboard', product.image], ['Light dashboard', product.lightImage]]
        : [['Dashboard', product.image]];
      const sequence = `/previews/${product.slug}-reveal.webp`;
      return <section key={product.slug}>
        <h2>{product.name}</h2>
        <div className={styles.images}>
          {variants.map(([label, src]) => <figure key={src}>
            <a href={src}><img src={src} width={product.imageWidth} height={product.imageHeight}
              loading="lazy" alt={`${product.name}, ${label.toLowerCase()} showcase concept`} /></a>
            <figcaption>{label}</figcaption>
          </figure>)}
        </div>
        <figure className={styles.sequence}>
          <a href={sequence}><img src={sequence} width={2400} height={450} loading="lazy"
            alt={`${product.name} scroll transition from its title through a partial reveal to the full dashboard`} /></a>
          <figcaption>Scroll reveal</figcaption>
        </figure>
      </section>;
    })}
  </main>;
}
