import Link from 'next/link';
import { portfolioEntries } from '../../lib/portfolio';
import PortfolioDeck from './PortfolioDeck';
import styles from './portfolio.module.css';

export default function PortfolioListing({ service }: { service?: string }) {
  const entries = portfolioEntries.filter(entry => !service || entry.service === service);
  const slides = entries.map(({id, title, href, image, imageWidth, alt, service}) => ({id, title, href, image, imageWidth, alt, service}));
  return <main className={styles.main} id="main">
    <header className={styles.intro}>
      <h1>Our Portfolio<span>.</span></h1>
      {service && <Link className={styles.open} href="/portfolio">See all projects</Link>}
    </header>
    {entries.length ? <PortfolioDeck key={service ?? 'all'} entries={slides}/> : <div className={styles.empty}>
      <h2>No projects in this service yet.</h2>
      <Link href="/portfolio" className={styles.open}>See all projects</Link>
    </div>}
  </main>;
}
