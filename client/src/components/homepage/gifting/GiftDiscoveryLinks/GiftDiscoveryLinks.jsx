import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import Icon from '../../../ui/Icon.jsx';

import styles from '../gifting.module.css';

/**
 * Editorial secondary discovery list separated by subtle hairlines.
 * Future budget-range links stay dormant unless `budgetRanges.enabled` is explicitly true.
 */
export default function GiftDiscoveryLinks({ links, budgetRanges, label = 'Curated gift guides' }) {
  const activeBudgetLinks = budgetRanges?.enabled ? budgetRanges.items : [];
  const allLinks = [...links, ...activeBudgetLinks];

  return (
    <ul className={styles.linkList} aria-label={label} data-testid="gifting-discovery-links">
      {allLinks.map((item, index) => (
        <li key={item.id} className={styles.linkItem} style={{ '--link-index': index }}>
          <Link to={item.to} className={styles.linkRow}>
            <span className={styles.linkLabel}>{item.label}</span>
            <Icon icon={ArrowRight} size={16} strokeWidth={1.35} className={styles.linkArrow} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
