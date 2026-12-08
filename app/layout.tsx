import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import Planner from '../components/Planner';
import SavLive from '../components/SavLive';
import { portfolioEntries } from '../lib/portfolio';
import PortfolioListing from './portfolio/PortfolioListing';
import SiteNavigation from '../components/HeaderNav';
import ScrollHandles from '../components/ScrollHandles';
import OpeningScreen from '../components/OpeningScreen';
import './globals.css';
import './planner.css';
import './motion.css';
import './controls.css';
import '../components/hover-icon.css';

export const viewport: Viewport = {width: 'device-width', initialScale: 1, viewportFit: 'cover'};
export const metadata: Metadata = {
  title: { default: 'Savtech — Digital agency for brands and products', template: '%s | Savtech' },
  description: 'Explore Savtech’s brand strategy, web and app development, growth marketing and AI automation services. See our work or start a project brief.',
  icons: { icon: '/assets/mark.svg' },
};

function Brand() {
  return <Link className="brand" href="/" aria-label="Savtech home"><img src="/assets/mark.svg" width="31" height="31" alt="" />Savtech</Link>;
}

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{__html:`(() => {
      const key = 'savtech-intro';
      const shown = 'shown-v2';
      for (const storage of ['localStorage','sessionStorage']) {
        try { if (window[storage].getItem(key) === shown) return; } catch {}
      }
      if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
      performance.mark(key);
      document.documentElement.dataset.intro = 'open';
      for (const storage of ['localStorage','sessionStorage']) {
        try { window[storage].setItem(key,shown); } catch {}
      }
    })()`}} />
  </head><body>
    <OpeningScreen />
    <a className="skip" href="#main">Skip to content</a>
    <SiteNavigation brand={<Brand />} portfolio={<PortfolioListing />}
      firstCovers={portfolioEntries.slice(0, 2).map(({image, imageWidth}) => ({image, imageWidth}))}>
      {children}
    </SiteNavigation>
    <footer className="wrap"><Brand /><a href="#main">Back to top</a></footer>
    <Planner /><SavLive /><ScrollHandles />
  </body></html>;
}
