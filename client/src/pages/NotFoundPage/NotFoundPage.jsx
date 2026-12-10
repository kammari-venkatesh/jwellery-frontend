import { Link } from 'react-router';

import { pageTitle } from '../../config/brand.js';

import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.root}>
      <title>{pageTitle('Page not found')}</title>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.message}>The page you are looking for does not exist or has moved.</p>
      <Link className={styles.link} to="/">
        Return to home
      </Link>
    </div>
  );
}
