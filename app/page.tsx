import Link from 'next/link';
import ParticleHero from '../components/ParticleHero';
import PortfolioGallery from '../components/PortfolioGallery';
import StackStrip from '../components/StackStrip';
import ScrollMain from '../components/ScrollMain';
import ServiceChapters from '../components/ServiceChapters';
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
    <section id="services" className="light"><div className="wrap block"><div className="section-title"><h2>Services<span>.</span></h2></div>
      <ServiceChapters showMark />
    </div></section>
    <div id="studio" aria-hidden="true" />
    <section className="wrap block agency" id="agency" data-reveal="group"><div><p className="meta">The agency</p><h2>Meet Savtech<span>.</span></h2></div>
      <div><p>We design and build digital products, AI systems and software for everyday business operations.</p><p>Tell us what your team is trying to change. Our project planner will help you outline a brief you can edit and share.</p><div className="agency-actions"><button className="action action-primary" data-plan>Plan a project <HoverIcon name="upRight" /></button><button className="action action-secondary" data-contact>Contact the agency</button></div></div>
    </section>
    <section id="pricing" className="wrap block agency inquiry-section" aria-labelledby="pricing-title" data-reveal="group">
      <div><p className="meta">Pricing</p><h2 id="pricing-title">A quote for your project<span>.</span></h2></div>
      <div><p>A new storefront, a mobile app and an integration each take different work. We price your project around its scope.</p>
        <dl className="quote-scope"><div><dt>What you need</dt><dd>The features, design work and integrations your team needs.</dd></div>
          <div><dt>What you already have</dt><dd>The brand assets, content and systems we can build on.</dd></div>
          <div><dt>When you need it</dt><dd>Your launch date and which features should ship first.</dd></div></dl>
        <button className="action action-primary" data-plan>Build my quote brief <HoverIcon name="upRight" /></button></div>
    </section>
    <section id="contact" className="wrap block agency inquiry-section" aria-labelledby="contact-title" data-reveal="group">
      <div><p className="meta">Contact us</p><h2 id="contact-title">Talk to Savtech<span>.</span></h2></div>
      <div><p>Tell us what you’re working on and where you could use a hand.</p>
        <button className="action action-primary" data-contact>Send an inquiry <HoverIcon name="upRight" /></button></div>
    </section>
  </ScrollMain>;
}
