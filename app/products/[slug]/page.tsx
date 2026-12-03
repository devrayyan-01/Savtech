import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { products } from '../../../lib/catalog';
import { productRecords } from '../../../lib/product-records';
import { ProductWorkflow } from './ProductWorkflow';
import StackLogo from '../../../components/StackLogo';
import ScrollMain from '../../../components/ScrollMain';
import HoverIcon from '../../../components/HoverIcon';
import ProductScreen from '../../../components/ProductScreen';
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

  const benefit = product.benefit;
  const records = productRecords[product.slug];
  const gain = ((benefit.beforeSeconds / benefit.afterSeconds - 1) * 100).toFixed(1);
  const weeklyHours = ((benefit.beforeSeconds - benefit.afterSeconds) * benefit.weeklyVolume / 3600).toFixed(1);
  const duration = (seconds: number) => Math.floor(seconds/60) + 'm ' + String(seconds%60).padStart(2,'0') + 's';

  return <ScrollMain key={product.slug} className={styles.main}>
    <div className={styles.wrap}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/portfolio">Portfolio</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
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
          <a className={styles.impactLink} href="#benefits-title"><span>Illustrative time saving</span>
            <strong>{duration(benefit.beforeSeconds - benefit.afterSeconds)}</strong> {benefit.savingLabel} <HoverIcon name="down" /></a>
          <h2 className={styles.stackLabel}>Technology stack</h2>
          <ul className={styles.stack}>{product.stack.map(tool => <li key={tool}><StackLogo name={tool} />{tool}</li>)}</ul>
        </div>
        <figure className={styles.visual}>
        <ProductScreen product={product} alt={`${product.name} dashboard. ${product.caption}.`} />
        <div className={styles.records}>
          <table>
            <caption>{records.title}</caption>
            <thead><tr>{records.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>{records.rows.map(([name, value, status]) => <tr key={name}>
              <th scope="row">{name}</th><td>{value}</td><td>{status}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <figcaption>{product.caption}</figcaption>
        </figure>
      </header>
      <section className={styles.workflow} aria-labelledby="benefits-title">
        <div><p className={styles.eyebrow}>Benefits</p><h2 id="benefits-title">{benefit.title}<span>.</span></h2>
          <p className={styles.benefitCopy}>{benefit.detail}</p></div>
        <div><h3 className={styles.stackLabel}>Illustrative productivity scenario</h3>
          <dl className={styles.figures}><div><dt>More {benefit.unit} per hour</dt><dd>+{gain}%</dd></div>
            <div><dt>Staff hours saved per week</dt><dd>{weeklyHours} h</dd></div></dl>
          <p className={styles.figureNote}>Suppose one {benefit.task} takes {duration(benefit.beforeSeconds)} today and {duration(benefit.afterSeconds)} with {product.name}.
            At {benefit.weeklyVolume} {benefit.unit} a week, that saves {weeklyHours} staff hours. These figures model that task using assumed times and volume.</p></div>
      </section>
      <section className={styles.workflow} aria-labelledby="workflow-title">
        <h2 id="workflow-title">How {product.name} works<span>.</span></h2>
        <ProductWorkflow key={product.slug} steps={product.workflow} />
      </section>
      <section className={styles.cta} aria-labelledby="project-cta-title">
        <p className={styles.eyebrow}>Your next project</p>
        <h2 id="project-cta-title">Have a problem like this to solve<span>?</span></h2>
        <div className={styles.actions}>
          <button type="button" data-plan={product.detail} className="action action-primary">Plan a project <HoverIcon name="upRight" /></button>
          <button type="button" data-contact className="action action-secondary">Contact the agency <HoverIcon name="upRight" /></button>
        </div>
      </section>
      <Link className={styles.next} href={`/products/${next.slug}`}><span>Next product</span><strong>{next.name} <HoverIcon name="upRight" /></strong></Link>
    </div>
  </ScrollMain>;
}
