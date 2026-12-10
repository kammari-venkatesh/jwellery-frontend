import { ArrowUpRight, Gem, Headphones, Package, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';

import styles from '../trust.module.css';

const TRUST_ICONS = {
  Gem,
  Package,
  ShieldCheck,
  Headphones,
};

/**
 * Single customer information pillar with thin-stroke Lucide icon and policy destination link.
 */
export default function TrustInformationItem({ item, index }) {
  const IconComponent = TRUST_ICONS[item.icon] ?? Gem;

  return (
    <li className={styles.item} style={{ '--trust-index': index }}>
      <Link to={item.to} className={styles.link}>
        <span className={styles.iconRow} aria-hidden="true">
          <IconComponent size={20} strokeWidth={1.35} />
        </span>

        <span className={styles.titleRow}>
          <span className={styles.title}>{item.title}</span>
          <ArrowUpRight
            size={14}
            strokeWidth={1.4}
            aria-hidden="true"
            className={styles.titleArrow}
          />
        </span>

        <p className={styles.summary}>{item.summary}</p>
      </Link>
    </li>
  );
}
