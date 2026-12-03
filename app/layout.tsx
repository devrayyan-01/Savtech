import type { Metadata } from 'next';
import Link from 'next/link';
import Planner from '../components/Planner';
import SavLive from '../components/SavLive';
import HeaderNav from '../components/HeaderNav';
import ScrollHandles from '../components/ScrollHandles';
import ThemeSwitch from '../components/ThemeSwitch';
import HoverIcon from '../components/HoverIcon';
import './globals.css';
import './planner.css';
import './motion.css';
import './controls.css';
import '../components/hover-icon.css';

export const metadata: Metadata = {
  title: { default: 'Savtech — Digital agency for brands and products', template: '%s | Savtech' },
  description: 'Explore Savtech’s brand strategy, web and app development, growth marketing and AI automation services. See our work or start a project brief.',
  icons: { icon: '/assets/mark.svg' },
};

function Brand() {
  return <Link className="brand" href="/" aria-label="Savtech home"><img src="/assets/mark.svg" width="31" height="31" alt="" />Savtech</Link>;
}

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html: `(function(){var m=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';try{m=localStorage.getItem('savtech-theme')||m}catch{}document.documentElement.dataset.theme=m})();`}} /></head><body>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header"><div className="top">
      <Brand />
      <HeaderNav />
      <div className="header-actions"><ThemeSwitch />
        <button className="contact" data-contact aria-label="Get in touch"><span className="contact-label">Get in touch</span><HoverIcon name="upRight" /></button>
      </div>
    </div></header>
    {children}
    <footer className="wrap"><Brand /><a href="#main">Back to top <HoverIcon name="up" /></a></footer>
    <Planner /><SavLive /><ScrollHandles />
  </body></html>;
}
