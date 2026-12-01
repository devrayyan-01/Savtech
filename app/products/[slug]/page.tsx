import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { products } from '../../../lib/catalog';
import { ProductWorkflow } from './ProductWorkflow';
import ScrollMain from '../../../components/ScrollMain';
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

  return <ScrollMain key={product.slug} className={styles.main}>
    <div className={styles.wrap}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/#products">Products</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
      <header className={styles.hero} key={product.slug}>
        <div>
          <p className={styles.eyebrow}>{product.category} · {product.name}</p>
          <h1 aria-label={product.name + '. ' + product.summary}>{product.summary}</h1>
          <p className={styles.lead}>{product.overview}</p>
          <dl className={styles.figures} data-reveal="figures" aria-label={product.name + ' in numbers'}>
            {product.figures.map(([value, label]) => <div key={label}>
              <dt>{label}</dt><dd>{value}</dd>
            </div>)}
          </dl>
          <p className={styles.figureNote}>{product.figureNote}</p>
          <h2 className={styles.stackLabel}>Technology stack</h2>
          <ul className={styles.stack}>{product.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
        </div>
        <figure className={styles.visual}>
        <img src={product.image} width="1586" height="992" alt={`${product.name} interface`} />
        <figcaption>{product.caption}</figcaption>
        </figure>
      </header>
      <section className={styles.workflow} aria-labelledby="workflow-title">
        <h2 id="workflow-title">How {product.name} works<span>.</span></h2>
        <ProductWorkflow key={product.slug} steps={product.workflow} />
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
  </ScrollMain>;
}
