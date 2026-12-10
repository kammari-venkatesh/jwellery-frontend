import { Link } from 'react-router';

import { Container } from '../../layout';

import styles from '../catalogue.module.css';

/**
 * Horizontal editorial style navigation tabs for category pages (e.g. All Rings, Solitaire, Bands).
 * Preserves active query filters/sort parameters in URLs or resets cleanly to the chosen subcategory.
 */
export default function SubcategoryNavigation({
  items,
  activeSlug,
  categoryLabel = 'category',
  querySuffix = '',
}) {
  if (!items?.length) return null;

  return (
    <div className={styles.subnavWrap}>
      <Container size="wide">
        <nav className={styles.subnav} aria-label={`${categoryLabel} styles`}>
          {items.map((item) => {
            const isActive = (!activeSlug && item.slug === 'all') || activeSlug === item.slug;
            const to = querySuffix ? `${item.to}?${querySuffix}` : item.to;
            return (
              <Link
                key={item.slug}
                to={to}
                className={styles.subnavLink}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </Container>
    </div>
  );
}
