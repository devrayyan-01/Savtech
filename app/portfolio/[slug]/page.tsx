import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { portfolioEntries } from '../../../lib/portfolio';
import { ThemedPicture } from '../../../components/ProductScreen';
import productStyles from '../../products/[slug]/product.module.css';
import styles from './detail.module.css';
import ScrollMain from '../../../components/ScrollMain';
import ProjectInquiryCTA from '../../../components/ProjectInquiryCTA';
import { ProductWorkflow, ProjectFacts } from '../../products/[slug]/ProductWorkflow';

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

  const next = designs[(designs.indexOf(design) + 1) % designs.length];
  return <ScrollMain key={design.id} className={productStyles.main}>
    <div className={productStyles.wrap}>
      <nav className={productStyles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/portfolio">Portfolio</Link><span aria-hidden="true">/</span><span>{design.title}</span></nav>
      <header className={productStyles.hero}>
        <div>
          <p className={productStyles.eyebrow}>{design.service} &middot; {design.kind}</p>
          <h1>{design.title}<span>.</span></h1>
          <p className={productStyles.lead}>{design.detail.lead}</p>
        </div>
        <figure className={productStyles.visual}>
          <div className={styles.preview}><ThemedPicture image={design.image} alt={design.alt} width={1536} height={1024} /></div>
          <figcaption>{design.title} &middot; {design.kind}</figcaption>
        </figure>
      </header>
      <section className={productStyles.workflow} aria-labelledby="details-heading">
        <h2 id="details-heading">Project details<span>.</span></h2>
        <ProjectFacts facts={design.detail.facts} />
      </section>
      <section className={productStyles.workflow} aria-labelledby="design-heading">
        <h2 id="design-heading">The design<span>.</span></h2>
        <ProductWorkflow steps={design.detail.steps} />
      </section>
      <ProjectInquiryCTA title={design.title} service={design.service} />
      <Link className={productStyles.next} href={next.href}><span>Next project</span><strong>{next.title}</strong></Link>
    </div>
  </ScrollMain>;
}
