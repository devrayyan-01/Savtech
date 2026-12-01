import styles from './StackStrip.module.css';

const rows = [
  ['Next.js', 'React', 'TypeScript', 'GSAP', 'WebGL', 'Docker', 'ERPNext'],
  ['Brand strategy', 'UI/UX design', 'Web development', 'Mobile apps', 'E-commerce', 'Growth marketing', 'AI automation'],
];

export default function StackStrip() {
  return <section className={styles.strip} aria-label="Our stack and capabilities" tabIndex={0}>
    <div className={styles.window}>{rows.map((row, i) => <div className={styles.track} key={row[0]}>
      {[0, 1, 2, 3].map(copy => <ul className={styles.group} aria-label={i ? 'Capabilities' : 'Technology stack'} aria-hidden={copy ? true : undefined} key={copy}>
        {row.map(label => <li key={label}>{label}</li>)}
      </ul>)}
    </div>)}</div>
  </section>;
}
