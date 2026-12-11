import Link from 'next/link';
import { portfolioEntries } from '../../lib/portfolio';
import PortfolioDeck from './PortfolioDeck';
import styles from './portfolio.module.css';

export default function PortfolioListing({ service }: { service?: string }) {
  const entries = portfolioEntries.filter(entry => !service || entry.service === service);
  const slides = entries.map(({id, title, href, image, imageWidth, alt, service}) => ({id, title, href, image, imageWidth, alt, service}));
  return <main className={styles.main} id="main">
    {service && <div className={styles.serviceBack}><Link href="/portfolio">← All projects</Link><p>{service}</p></div>}
    {entries.length ? <PortfolioDeck key={service ?? 'all'} entries={slides} motion={!service}/> : <div className={styles.empty}>
      <h1>No projects in this service yet.</h1>
      <Link href="/portfolio">See all projects</Link>
    </div>}
  </main>;
}
