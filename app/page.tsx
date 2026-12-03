import Link from 'next/link';
import ParticleHero from '../components/ParticleHero';
import PortfolioGallery from '../components/PortfolioGallery';
import StackStrip from '../components/StackStrip';
import ScrollMain from '../components/ScrollMain';
import AgencyChapters from '../components/AgencyChapters';
import ServiceReveal from '../components/ServiceReveal';
import HoverIcon from '../components/HoverIcon';

export default function Home() {
  return <ScrollMain>
    <section className="hero" aria-labelledby="hero-title">
      <ParticleHero />
      <div className="wrap hero-inner">
        <h1 id="hero-title">Your <em>digital agency</em><br />from brand to <em>launch.</em></h1>
        <p className="hero-proof">Brand strategy, websites, apps, growth marketing and AI automation.</p>
        <div className="hero-links"><a className="action action-primary" href="#idea">Start a project <HoverIcon name="down" /></a>
          <a href="#work" className="action action-secondary">View our work <HoverIcon name="downRight" /></a></div>
      </div>
    </section>
    <StackStrip />
    <section className="wrap project-intake" id="project-intake" aria-labelledby="project-question" data-reveal="group">
        <h2 id="project-question">What are you trying to build or improve?</h2>
        <form id="project-form">
          <label className="sr" htmlFor="idea">Describe your project</label>
          <input id="idea" name="idea" placeholder="Describe your project…" maxLength={2000} required />
          <button type="submit" className="send" aria-label="Start the project planner"><HoverIcon name="right" /></button>
        </form>
    </section>
    <div className="wrap bridge"><span>Design <b>/</b> Development <b>/</b> Operations</span><Link href="/portfolio" prefetch={true}>Browse our portfolio <HoverIcon name="upRight" /></Link></div>
    <div id="products"><PortfolioGallery /></div>
    <ServiceReveal />
    <div id="studio" aria-hidden="true" />
    <AgencyChapters />
  </ScrollMain>;
}
