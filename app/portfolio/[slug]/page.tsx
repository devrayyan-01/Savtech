import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { portfolioEntries } from '../../../lib/portfolio';
import { ThemedPicture } from '../../../components/ProductScreen';
import productStyles from '../../products/[slug]/product.module.css';
import styles from './detail.module.css';

const designs = portfolioEntries.filter(entry => entry.detail);

export function generateStaticParams() {
  return designs.map(entry => ({ slug: entry.href.split('/').at(-1)! }));
}

function findDesign(slug: string) {
  return designs.find(entry => entry.href === `/portfolio/${slug}`);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const design = findDesign(slug);
  return design
    ? { title: design.title, description: design.description }
    : { title: 'Portfolio design' };
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = findDesign(slug);
  if (!design?.detail) notFound();

  return <main className={styles.main} id="main">
    <Link href="/portfolio" className={styles.back}>All work</Link>
    <article>
      <div className={productStyles.hero}>
        <header>
          <p className={productStyles.eyebrow}>{design.service} · {design.kind}</p>
          <h1>{design.title}<span>.</span></h1>
          <p className={productStyles.lead}>{design.detail.lead}</p>
        </header>
        <figure className={styles.preview}>
          <ThemedPicture image={design.image} alt={design.alt} />
          <figcaption>{design.title} <span aria-hidden="true">·</span> {design.kind}</figcaption>
        </figure>
      </div>
      <div className={styles.information}>
        <section aria-labelledby="details-heading">
          <h2 id="details-heading">Project details</h2>
          <dl className={styles.facts}>
            {design.detail.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
          </dl>
        </section>
        <section aria-labelledby="design-heading" className={styles.notes}>
          <h2 id="design-heading">The design</h2>
          {design.detail.notes.map(note => <p key={note}>{note}</p>)}
        </section>
      </div>
      <button type="button" data-plan="" data-plan-reference={design.title} data-plan-service={design.service} className="action action-primary">Plan a similar project</button>
      <Link href="/portfolio" className={styles.more}>Explore more work</Link>
    </article>
  </main>;
}
