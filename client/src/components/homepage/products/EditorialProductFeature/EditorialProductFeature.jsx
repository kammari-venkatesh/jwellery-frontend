import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { ProductCard } from '../../../commerce';
import Icon from '../../../ui/Icon.jsx';
import ProductSectionHeading from '../ProductSectionHeading/ProductSectionHeading.jsx';

import styles from './EditorialProductFeature.module.css';

/**
 * Asymmetric split composition on desktop (editorial campaign left · curated products right)
 * that flows vertically on mobile: Heading → Campaign image → 2-up Product cards → Collection CTA.
 */
export default function EditorialProductFeature({
  headingId,
  eyebrow,
  heading,
  supporting,
  action,
  campaign,
  products,
  isWishlisted,
  onWishlistToggle,
  onQuickView,
}) {
  return (
    <div className={styles.layout}>
      <div className={styles.header}>
        <ProductSectionHeading
          headingId={headingId}
          eyebrow={eyebrow}
          heading={heading}
          supporting={supporting}
          variant="stacked"
        />
      </div>

      <figure className={styles.campaign}>
        <div className={styles.campaignMask}>
          <img
            className={styles.campaignImage}
            src={campaign.src}
            alt={campaign.alt}
            width={campaign.width}
            height={campaign.height}
            loading="lazy"
            decoding="async"
          />
        </div>
      </figure>

      <ul
        className={styles.products}
        aria-label={`${heading} featured pieces`}
        role="list"
        data-testid="bestsellers-products"
      >
        {products.map((product, index) => (
          <li key={product.id} className={styles.productItem} style={{ '--feature-index': index }}>
            <ProductCard
              product={product}
              loading={Boolean(product.placeholder)}
              wishlisted={isWishlisted?.(product.id)}
              onWishlistChange={(next) => onWishlistToggle?.(product.id, next)}
              onQuickView={onQuickView}
              showCompareAt={false}
            />
          </li>
        ))}
      </ul>

      {action && (
        <div className={styles.ctaWrap}>
          <Link to={action.to} className={styles.cta}>
            <span className={styles.ctaLabel}>{action.label}</span>
            <Icon icon={ArrowRight} size={16} strokeWidth={1.35} className={styles.ctaArrow} />
          </Link>
        </div>
      )}
    </div>
  );
}
