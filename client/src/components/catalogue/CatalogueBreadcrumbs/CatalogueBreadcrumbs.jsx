import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import styles from '../catalogue.module.css';

/** Semantic breadcrumb navigation for catalogue category, collection, and search views. */
export default function CatalogueBreadcrumbs({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      <ol className={styles.breadcrumbList}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.breadcrumbItem}>
              {index > 0 && <ChevronRight size={12} strokeWidth={1.5} aria-hidden="true" />}
              {item.to && !isLast ? (
                <Link to={item.to} className={styles.breadcrumbLink}>
                  {item.label}
                </Link>
              ) : (
                <span
                  className={styles.breadcrumbCurrent}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
