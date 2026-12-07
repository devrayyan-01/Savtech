import styles from '../app/products/[slug]/product.module.css';

export default function ProjectInquiryCTA({ title, service }: { title: string; service: string }) {
  return (
    <section className={styles.cta} aria-labelledby="project-cta-title">
      <p className={styles.eyebrow}>Your next project</p>
      <h2 id="project-cta-title">Have a problem like this to solve<span>?</span></h2>
      <div className="project-actions">
        <button type="button" data-plan="" data-plan-reference={title} data-plan-service={service} className="action action-primary">Plan a similar project</button>
        <button type="button" data-contact className="action action-secondary">Contact the agency</button>
      </div>
    </section>
  );
}
