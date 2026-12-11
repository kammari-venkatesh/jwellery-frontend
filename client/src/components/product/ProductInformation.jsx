import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import Icon from '../ui/Icon.jsx';

import { productEyebrow } from './productCopy.js';
import styles from './product.module.css';
import ProductPrice from './ProductPrice.jsx';

/**
 * Product heading block: eyebrow, Marcellus name (the page's only h1), metal/stone summary,
 * price and short description. Variant controls and actions are passed in as children so the
 * order matches the mobile reading order.
 */
export default function ProductInformation({ product, materials, price, children }) {
  const verified = materials?.verified === true;
  const summary = verified
    ? [materials.baseMaterial, materials.plating, materials.finish, materials.decorativeStones]
        .filter(Boolean)
        .join(' · ')
    : product.material;
  return (
    <div className={styles.information}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>{productEyebrow(product)}</p>
        <h1 className={styles.title}>{product.name}</h1>
        {summary && <p className={styles.summary}>{summary}</p>}
        {summary && !verified && (
          <p className={styles.priceNote} data-testid="material-note">
            Illustrative specification
          </p>
        )}
      </header>
      <ProductPrice price={price} />
      <p className={styles.description}>{product.description}</p>
      {children}
    </div>
  );
}

/** Discreet assistance: links to the existing (preview) assistance page only. */
export function ProductAssistance() {
  return (
    <div className={styles.assistance}>
      <p className={styles.assistanceText}>Need help choosing a piece or a size?</p>
      <Link className={styles.inlineLink} to="/assistance">
        Personal Assistance
        <Icon icon={ArrowRight} size={14} />
      </Link>
    </div>
  );
}
