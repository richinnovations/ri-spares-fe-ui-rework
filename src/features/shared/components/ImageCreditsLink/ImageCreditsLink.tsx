import Link from 'next/link';
import styles from './ImageCreditsLink.module.scss';

/** Small muted footer link to the /attributions page — required credit surface
 * for the CC-licensed imagery apresolver serves. */
export function ImageCreditsLink() {
  return (
    <p className={styles.root}>
      <Link href="/attributions" className={styles.link}>
        Image credits
      </Link>
    </p>
  );
}
