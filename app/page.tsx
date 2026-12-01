import ParticleHero from '../components/ParticleHero';
import PortfolioGallery from '../components/PortfolioGallery';
import StackStrip from '../components/StackStrip';
import ScrollMain from '../components/ScrollMain';
import { services } from '../lib/catalog';

export default function Home() {
  return <ScrollMain>
    <section className="hero" aria-labelledby="hero-title">
      <ParticleHero />
      <div className="wrap hero-inner">
        <h1 id="hero-title">Your <em>digital agency</em><br />from brand to <em>launch.</em></h1>
        <p className="hero-proof">Brand strategy, websites, apps, growth marketing and AI automation.</p>
        <div className="hero-links"><a className="action action-primary" href="#idea">Start a project <span aria-hidden="true">↓</span></a>
          <a href="#work" className="action action-secondary">View our work <span aria-hidden="true">↘</span></a></div>
      </div>
    </section>
    <StackStrip />
    <section className="wrap project-intake" id="project-intake" aria-labelledby="project-question" data-reveal="group">
        <h2 id="project-question">What are you trying to build or improve?</h2>
        <form id="project-form">
          <label className="sr" htmlFor="idea">Describe your project</label>
          <input id="idea" name="idea" placeholder="Describe your project…" maxLength={2000} required />
          <button type="submit" className="send" aria-label="Start the project planner">→</button>
        </form>
    </section>
    <div className="wrap bridge"><span>AI systems <b>/</b> Apps <b>/</b> Business solutions</span><a href="#products">Explore products ↓</a></div>
    <div id="products"><PortfolioGallery /></div>
    <section id="services" className="light"><div className="wrap block"><div className="section-title"><h2>Services<span>.</span></h2></div>
      <div className="service-list" data-reveal="rows">{services.map(service => <details key={service.name}><summary><svg className="service-icon" aria-hidden="true" viewBox="0 0 24 24"><use href={'/assets/service-icons.svg#' + service.name.split(' ')[0].toLowerCase()} /></svg>{service.name}<span className="plus" aria-hidden="true" /></summary><p>{service.description}</p><p className="service-delivery">{service.deliverables}</p></details>)}</div>
    </div></section>
    <section className="wrap block studio" id="studio" data-reveal="group"><div><p className="meta">The studio</p><h2>Meet Savtech<span>.</span></h2></div>
      <div><p>We design and build digital products, AI systems and software for everyday business operations.</p><p>Tell us what your team is trying to change. Our project planner will help you outline a brief you can edit and share.</p><div className="studio-actions"><button className="action action-primary" data-plan>Plan a project <span aria-hidden="true">↗</span></button><button className="action action-secondary" data-contact>Contact the studio</button></div></div>
    </section>
  </ScrollMain>;
}
