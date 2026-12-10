import { Link } from 'react-router';

import { brand } from '../../../config/brand.js';

import styles from './BrandWordmark.module.css';

/**
 * The brand wordmark in Marcellus 400 (never bold, never synthesised). Links home unless
 * `asLink` is false. `size`: lg (desktop header) · md (mobile header) · sm (drawer).
 */
export default function BrandWordmark({ size = 'lg', asLink = true, className = '', onClick }) {
  if (!asLink) {
    return (
      <span className={`${styles.wordmark} ${className}`} data-size={size}>
        {brand.name}
      </span>
    );
  }
  return (
    <Link
      to="/"
      className={`${styles.wordmark} ${styles.link} ${className}`}
      data-size={size}
      aria-label={`${brand.name}, home`}
      onClick={onClick}
    >
      {brand.name}
    </Link>
  );
}
