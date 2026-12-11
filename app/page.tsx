import ParticleHero from '../components/ParticleHero';
import PortfolioGallery from '../components/PortfolioGallery';
import StackStrip from '../components/StackStrip';
import ScrollMain from '../components/ScrollMain';
import AgencyChapters from '../components/AgencyChapters';
import ServiceReveal from '../components/ServiceReveal';

export default function Home() {
  return <ScrollMain className="homepage">
    <section className="hero" aria-labelledby="hero-title">
      <ParticleHero />
      <div className="wrap hero-inner">
        <h1 id="hero-title">We shape <em>your brand.</em><br />We bring it <em>to life.</em></h1>
        <p className="hero-proof">We design your identity, build your websites and apps, and create campaigns that help people find you.</p>
        <div className="hero-links"><a className="action action-primary" href="#idea">Start a project</a>
          <a href="#work" className="action action-secondary">View our products</a></div>
      </div>
    </section>
    <StackStrip />
    <section className="wrap project-intake" id="project-intake" aria-labelledby="project-question" data-reveal="group">
        <h2 id="project-question">What are you trying to build or improve?</h2>
        <form id="project-form">
          <label className="sr" htmlFor="idea">Describe your project</label>
          <input id="idea" name="idea" placeholder="Describe your project…" maxLength={2000} required />
          <button type="submit" className="send" aria-label="Start the project planner">Start</button>
        </form>
    </section>
    <div className="wrap bridge"><span>Design <b>/</b> Development <b>/</b> Operations</span><a href="#work">Browse products</a></div>
    <div id="products"><PortfolioGallery /></div>
    <ServiceReveal />
    <div id="studio" aria-hidden="true" />
    <AgencyChapters />
  </ScrollMain>;
}
