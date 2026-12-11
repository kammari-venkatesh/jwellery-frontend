import { Link } from 'react-router';

import { useAdminPath } from '../../routes/adminPaths.js';

import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  const adminPath = useAdminPath();
  return (
    <div className={styles.root}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.message}>The page you are looking for does not exist or has moved.</p>
      <Link className={styles.link} to={adminPath('')}>
        Return to home
      </Link>
    </div>
  );
}
