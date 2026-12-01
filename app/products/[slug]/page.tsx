import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { products } from '../../../lib/catalog';
import styles from './product.module.css';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map(product => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) return { title: 'Product not found | Savtech' };
  return { title: product.name, description: product.detail };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const index = products.indexOf(product);
  const next = products[(index + 1) % products.length];

  return <main id="main" className={styles.main}>
    <div className={styles.wrap}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/#products">Products</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>{String(index + 1).padStart(2, '0')} / {product.category}</p>
        <h1>{product.name}<span>.</span></h1>
        <p className={styles.lead}>{product.summary}</p>
      </header>
      <figure className={styles.visual}>
        <img src={product.image} width="1586" height="992" alt={`${product.name} interface`} />
        <figcaption>{product.caption}</figcaption>
      </figure>
      <section className={styles.workflow} aria-labelledby="workflow-title">
        <div><p className={styles.eyebrow}>The workflow</p><h2 id="workflow-title">How it works<span>.</span></h2></div>
        <p>{product.detail}</p>
      </section>
      <section className={styles.cta} aria-labelledby="project-cta-title">
        <p className={styles.eyebrow}>Your next project</p>
        <h2 id="project-cta-title">Have a problem like this to solve<span>?</span></h2>
        <div className={styles.actions}>
          <button type="button" data-plan={product.detail} className="action action-primary">Plan a project <span aria-hidden="true">↗</span></button>
          <button type="button" data-contact className="action action-secondary">Contact the studio <span aria-hidden="true">↗</span></button>
        </div>
      </section>
      <Link className={styles.next} href={`/products/${next.slug}`}><span>Next product</span><strong>{next.name} ↗</strong></Link>
    </div>
  </main>;
}
