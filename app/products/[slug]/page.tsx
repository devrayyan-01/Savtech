import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { products } from '../../../lib/catalog';
import { ProductWorkflow } from './ProductWorkflow';
import StackLogo from '../../../components/StackLogo';
import ScrollMain from '../../../components/ScrollMain';
import ProductScreen from '../../../components/ProductScreen';
import styles from './product.module.css';
import { portfolioEntries } from '../../../lib/portfolio';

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
  const inquiry = portfolioEntries.find(entry => entry.id === product.slug);

  const benefit = product.benefit;
  const savedSeconds = benefit.beforeSeconds - benefit.afterSeconds;
  const timeReduction = (100 * savedSeconds / benefit.beforeSeconds).toFixed(1);
  const weeklyHours = (savedSeconds * benefit.weeklyVolume / 3600).toFixed(1);
  const duration = (seconds: number) => Math.floor(seconds/60) + 'm ' + String(seconds%60).padStart(2,'0') + 's';

  return <ScrollMain key={product.slug} className={styles.main}>
    <div className={styles.wrap}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/portfolio">Portfolio</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
      <header className={styles.hero} key={product.slug}>
        <div>
          <p className={styles.eyebrow}>{product.category} · {product.name}</p>
          <h1 aria-label={product.name + '. ' + product.summary}>{product.summary}</h1>
          <p className={styles.lead}>{product.overview}</p>
          <h2 className={styles.stackLabel}>Potential time savings</h2>
          <dl className={styles.figures} data-reveal="figures" aria-label={product.name + ' potential time savings'}>
            <div><dt>{benefit.savingLabel}</dt><dd>{timeReduction}%</dd></div>
            <div><dt>Staff time saved per week</dt><dd>{weeklyHours} h</dd></div>
          </dl>
          <p className={styles.figureNote}>Estimate for a team handling {benefit.weeklyVolume} {benefit.unit} per week. <a href="#benefits-title">See the assumptions</a></p>
          <h2 className={styles.stackLabel}>Technology stack</h2>
          <ul className={styles.stack}>{product.stack.map(tool => <li key={tool}><StackLogo name={tool} />{tool}</li>)}</ul>
        </div>
        <figure className={styles.visual}>
          <ProductScreen product={product} alt={`${product.name} dashboard. ${product.caption}.`} />
          <figcaption>{product.caption}</figcaption>
        </figure>
      </header>
      <section className={styles.workflow} aria-labelledby="benefits-title">
        <div><p className={styles.eyebrow}>Benefits</p><h2 id="benefits-title">{benefit.title}<span>.</span></h2>
          <p className={styles.benefitCopy}>{benefit.detail}</p></div>
        <div><h3 className={styles.stackLabel}>Illustrative productivity scenario</h3>
          <dl className={styles.figures}><div><dt>Assumed time today</dt><dd>{duration(benefit.beforeSeconds)}</dd></div>
            <div><dt>Modeled time with {product.name}</dt><dd>{duration(benefit.afterSeconds)}</dd></div></dl>
          <p className={styles.figureNote}>For one {benefit.task}, the difference is {duration(savedSeconds)}.
            Across {benefit.weeklyVolume} {benefit.unit} per week, that adds up to about {weeklyHours} staff hours. Actual savings depend on your workflow.</p></div>
      </section>
      <section className={styles.workflow} aria-labelledby="workflow-title">
        <h2 id="workflow-title">How {product.name} works<span>.</span></h2>
        <ProductWorkflow key={product.slug} steps={product.workflow} />
      </section>
      <section className={styles.cta} aria-labelledby="project-cta-title">
        <p className={styles.eyebrow}>Your next project</p>
        <h2 id="project-cta-title">Have a problem like this to solve<span>?</span></h2>
        <div className={styles.actions}>
          <button type="button" data-plan="" data-plan-reference={inquiry?.title} data-plan-service={inquiry?.service} className="action action-primary">Plan a similar project</button>
          <button type="button" data-contact className="action action-secondary">Contact the agency</button>
        </div>
      </section>
      <Link className={styles.next} href={`/products/${next.slug}`}><span>Next product</span><strong>{next.name}</strong></Link>
    </div>
  </ScrollMain>;
}
