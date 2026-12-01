import Link from 'next/link';
import ParticleHero from '../components/ParticleHero';
import WorkList from '../components/WorkList';
import ProductOrbit from '../components/ProductOrbit';
import { products, services } from '../lib/catalog';

export default function Home() {
  return <main id="main">
    <section className="hero" aria-labelledby="hero-title">
      <ParticleHero />
      <div className="wrap hero-inner">
        <h1 id="hero-title">Software that<br />earns its place<span>.</span></h1>
        <p className="hero-proof">From project reviews to customer conversations and stock control, we build tools around the people doing the work.</p>
        <div className="hero-links"><a className="contact" href="#project-intake">Start a project ↗</a>
          <a href="#work" className="work-link">View our work <span aria-hidden="true">↘</span></a></div>
      </div>
    </section>
    <section className="wrap project-intake" id="project-intake" aria-labelledby="project-question">
        <h2 id="project-question">What are you trying to build or improve?</h2>
        <form id="project-form">
          <label className="sr" htmlFor="idea">Describe your project</label>
          <input id="idea" name="idea" placeholder="Describe your project…" maxLength={2000} required />
          <button type="submit" className="send" aria-label="Start the project planner">→</button>
        </form>
    </section>
    <div className="wrap bridge"><span>AI systems <b>/</b> Apps <b>/</b> Business solutions</span><a href="#products">Explore products ↓</a></div>
    <section id="products"><ProductOrbit /></section>
    <section className="wrap block" id="work"><div className="section-title"><h2>Selected work<span>.</span></h2></div>
      <WorkList>{products.map(product =>
        <Link key={product.slug} href={'/products/' + product.slug} className="project-row">
          <img className="project-thumb" src={product.image} width="108" height="66" loading="lazy" alt="" />
          <span className="row-name">{product.name}</span><span className="row-category">{product.category}</span><span aria-hidden="true">↗</span>
        </Link>)}</WorkList>
    </section>
    <section id="services" className="light"><div className="wrap block"><div className="section-title"><h2>Services<span>.</span></h2></div>
      <div className="service-list">{services.map(service => <details key={service.name}><summary><svg className="service-icon" aria-hidden="true" viewBox="0 0 24 24"><use href={'/assets/service-icons.svg#' + service.name.split(' ')[0].toLowerCase()} /></svg>{service.name}<span className="plus" aria-hidden="true" /></summary><p>{service.description}</p></details>)}</div>
    </div></section>
    <section className="wrap block studio" id="studio"><div><p className="meta">The studio</p><h2>Meet Savtech<span>.</span></h2></div>
      <div><p>We design and build digital products, AI systems and software for everyday business operations.</p><p>Tell us what your team is trying to change. Our project planner will help you outline a brief you can edit and share.</p><button className="pill" data-plan>Plan a project ↗</button><button className="text-btn" data-contact>Contact the studio</button></div>
    </section>
  </main>;
}
