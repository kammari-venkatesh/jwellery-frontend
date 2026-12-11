import { Link } from 'react-router';

import { pageTitle } from '../../config/brand.js';

import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.root} data-testid="not-found-page">
      <title>{pageTitle('Page not found')}</title>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.message}>The page you are looking for does not exist or has moved.</p>
      <nav aria-label="Ways forward" className={styles.links}>
        <Link className={styles.link} to="/">
          Return to home
        </Link>
        <Link className={styles.link} to="/shop">
          Shop all jewellery
        </Link>
        <Link className={styles.link} to="/assistance">
          Personal assistance
        </Link>
      </nav>
    </div>
  );
}
