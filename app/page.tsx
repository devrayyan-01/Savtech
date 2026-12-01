import Link from 'next/link';
import ParticleHero from '../components/ParticleHero';
import ProductOrbit from '../components/ProductOrbit';
import { products, services } from '../lib/catalog';

export default function Home() {
  return <main id="main">
    <section className="hero" aria-labelledby="hero-title">
      <ParticleHero />
      <div className="wrap hero-inner"><div className="hero-copy">
        <p className="discipline"><i />Digital product studio</p>
        <h1 id="hero-title">What are you<br />trying to build<br />or <span>improve?</span></h1>
        <form id="project-form">
          <label className="sr" htmlFor="idea">Describe your project</label>
          <input id="idea" name="idea" placeholder="Describe your project…" maxLength={2000} required />
          <button type="submit" className="send" aria-label="Start the project planner">→</button>
        </form>
        <a href="#work" className="work-link">View our work <span aria-hidden="true">↘</span></a>
      </div></div>
    </section>
    <div className="wrap bridge"><span>AI systems <b>/</b> Apps <b>/</b> Business solutions</span><a href="#products">Explore products ↓</a></div>
    <section id="products"><ProductOrbit /></section>
    <section className="wrap block" id="work"><div className="section-title"><h2>Selected work<span>.</span></h2></div>
      <div className="project-index">{products.map(product =>
        <Link key={product.slug} href={'/products/' + product.slug} className="project-row">
          <span className="row-name">{product.name}</span><span className="row-category">{product.category}</span><span aria-hidden="true">↗</span>
        </Link>)}</div>
    </section>
    <section id="services" className="light"><div className="wrap block"><div className="section-title"><h2>Services<span>.</span></h2></div>
      <div className="service-list">{services.map(service => <details key={service.name}><summary>{service.name}<span className="plus" aria-hidden="true" /></summary><p>{service.description}</p></details>)}</div>
    </div></section>
    <section className="wrap block studio" id="studio"><div><p className="meta">The studio</p><h2>Meet Savtech<span>.</span></h2></div>
      <div><p>We design and build digital products, AI systems and software for everyday business operations.</p><p>Tell us what your team is trying to change. Our project planner will help you outline a brief you can edit and share.</p><button className="pill" data-plan>Plan a project ↗</button><button className="text-btn" data-contact>Contact the studio</button></div>
    </section>
  </main>;
}
