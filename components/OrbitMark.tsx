import styles from './PortfolioGallery.module.css';

export default function OrbitMark() {
  return <div className={styles.orbitCore} aria-hidden="true">
    <span className={styles.orbitTrack}><i /></span>
    <span className={styles.orbitTrack}><i /></span>
    <span className={styles.orbitTrack}><i /></span>
    <img src="/assets/mark.svg" alt="" width="240" height="240" />
  </div>;
}
