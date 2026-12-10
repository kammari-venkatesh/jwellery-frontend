import { Outlet } from 'react-router';

import { SiteFooter } from '../../components/layout';
import { SiteHeader } from '../../components/navigation';
import { useStickyHeader } from '../../hooks/useStickyHeader.js';

import styles from './StorefrontLayout.module.css';

/**
 * Customer-facing shell: skip link, sticky site header, routed page content, and editorial footer.
 */
export default function StorefrontLayout() {
  const { sentinelRef, compact } = useStickyHeader();
  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
      <SiteHeader compact={compact} />
      <main id="main-content" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
