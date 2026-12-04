import type { Metadata } from 'next';
import Link from 'next/link';
import PortfolioFilter from './PortfolioFilter';
import { portfolioEntries } from '../../lib/portfolio';
import { services } from '../../lib/catalog';
import PortfolioDeck from './PortfolioDeck';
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
      <p>Explore the interfaces, identities, and systems we design. Flip through the work or filter by service.</p>
    </header>
    <PortfolioFilter active={service} services={services.map(item => item.name)} count={entries.length} />
    {entries.length ? <PortfolioDeck key={service ?? 'all'} entries={entries}/> : <div className={styles.empty}>
      <h2>No projects in this service yet.</h2>
      <Link href="/portfolio" className={styles.open}>See all projects</Link>
    </div>}
  </main>;
}
