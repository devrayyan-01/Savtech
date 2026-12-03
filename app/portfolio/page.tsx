import type { Metadata } from 'next';
import Link from 'next/link';
import { portfolioEntries } from '../../lib/portfolio';
import { services } from '../../lib/catalog';
import { ThemedPicture } from '../../components/ProductScreen';
import HoverIcon from '../../components/HoverIcon';
import styles from './portfolio.module.css';

export const metadata: Metadata = {
  title: 'Our Portfolio',
  description: 'Explore Savtech’s websites, apps, brand design, and business systems. Browse work by service and see the original interfaces.',
};

export default async function PortfolioPage({ searchParams }: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const requested = (await searchParams).service;
  const service = services.find(item => item.name === requested)?.name;
  const entries = portfolioEntries.filter(entry => !service || entry.service === service);
  return <main className={styles.main} id="main">
    <header className={styles.intro}>
      <h1>Our Portfolio<span>.</span></h1>
      <p>Explore the interfaces, identities, and systems we design. Choose a service to see the work behind it.</p>
    </header>
    <nav className={styles.filters} aria-label="Filter portfolio by service">
      <Link href="/portfolio" scroll={false} aria-current={service ? undefined : 'true'}>All work</Link>
      {services.map(({ name }) => <Link key={name} scroll={false}
        href={{ pathname: '/portfolio', query: { service: name } }}
        aria-current={service === name ? 'true' : undefined}>{name}</Link>)}
    </nav>
    <div className={styles.grid}>
      {entries.map((entry, index) => {
        const product = entry.kind === 'Product';
        return <article id={entry.id} key={entry.id} className={styles.project}>
          <a className={styles.mount} href={entry.href}
            aria-label={`Explore ${entry.title}`}>
            <ThemedPicture image={entry.image} alt={entry.alt}
              loading={index < 2 ? 'eager' : 'lazy'} decoding="async" />
          </a>
          <div className={styles.details}>
            <p className={styles.category}>{entry.service} <span>·</span> {entry.kind}</p>
            <h2>{entry.title}</h2>
            <p>{entry.description}</p>
            <a href={entry.href} className={styles.open}>
              {product ? 'Explore product' : 'View design'} <HoverIcon name="upRight" />
            </a>
          </div>
        </article>;
      })}
    </div>
  </main>;
}
