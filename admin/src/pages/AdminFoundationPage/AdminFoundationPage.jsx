import { env } from '../../config/env.js';
import { useBackendStatus } from '../../hooks/useBackendStatus.js';

import styles from './AdminFoundationPage.module.css';

const STATUS_LABELS = { checking: 'Checking…', up: 'Available', down: 'Unavailable' };

/**
 * TEMPORARY Phase 00 admin screen that verifies the build, shared tokens and API connection.
 * No admin features or authentication exist yet.
 */
export default function AdminFoundationPage() {
  const backend = useBackendStatus();

  return (
    <div className={styles.page}>
      <p className={styles.eyebrow}>Phase 00 · Admin foundation</p>
      <h1 className={styles.title}>{env.appName}</h1>
      <p className={styles.lede}>
        Temporary screen confirming the administration application is running. Management tools and
        sign-in are built in later phases.
      </p>
      <section className={styles.card} aria-labelledby="status-heading">
        <h2 id="status-heading" className={styles.cardTitle}>
          System status
        </h2>
        <dl className={styles.status}>
          <div className={styles.statusRow}>
            <dt>API</dt>
            <dd data-state={backend.api}>{STATUS_LABELS[backend.api]}</dd>
          </div>
          <div className={styles.statusRow}>
            <dt>Database</dt>
            <dd data-state={backend.database}>{STATUS_LABELS[backend.database]}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
