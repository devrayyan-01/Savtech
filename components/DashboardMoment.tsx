import styles from './DashboardMoment.module.css';

/** Passive UI changes that appear within the original dashboard image bounds. */
export function DashboardMoment({ product }: { product: string }) {
  switch (product) {
    case 'trivio':
      return <div className={styles.moment} aria-hidden="true"><span className={styles.reviewPill}><span aria-hidden="true">✓</span> Approved</span></div>;
    case 'sav-live':
      return <div className={styles.moment} aria-hidden="true"><span className={styles.avatar}>A</span><span className={styles.chatBubble}>Could you send the tracking link?</span></div>;
    case 'erp':
      return <div className={styles.moment} aria-hidden="true"><div className={styles.stockCount}><span className={styles.stockLabel}>Stock on hand</span><span className={styles.stockNumbers}><span className={styles.stockBefore}>120</span><strong className={styles.stockAfter}>168</strong></span><span className={styles.stockDelta}>+48 received</span></div></div>;
    case 'vision':
      return <div className={styles.moment} aria-hidden="true"><span className={styles.detectLabel}>Phone 95%</span><span className={styles.detectBox} /></div>;
    case 'candidate-sourcing':
      return <div className={styles.moment} aria-hidden="true"><span className={styles.shortlistPill}>Shortlisted</span></div>;
    case 'backlink-automation':
      return <div className={styles.moment} aria-hidden="true"><span className={styles.pitchPill}>Ready to pitch</span></div>;
    default:
      return null;
  }
}
