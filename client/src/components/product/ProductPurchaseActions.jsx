import { forwardRef } from 'react';
import { CircleCheck, Heart, Info } from 'lucide-react';

import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';

import { ADD_LABELS, availabilityText } from './productCopy.js';
import styles from './product.module.css';

/**
 * Add to Bag + wishlist. Unavailable states disable Add to Bag with a visible reason; an
 * incomplete selection keeps it enabled so pressing it can explain what is missing.
 * The confirmation renders only from the bag's actual result.
 */
const ProductPurchaseActions = forwardRef(function ProductPurchaseActions(
  {
    purchaseState,
    missingLabels,
    onAdd,
    confirmation,
    wishlisted,
    onToggleWishlist,
    productName,
    onViewBag,
  },
  ref,
) {
  const blocked =
    purchaseState.status === 'unavailable' || purchaseState.status === 'product-unavailable';

  return (
    <div ref={ref} className={styles.purchase} data-testid="purchase-actions">
      <p
        className={styles.availability}
        data-status={purchaseState.status}
        data-testid="availability"
      >
        {blocked && <Icon icon={Info} size={16} />}
        {availabilityText(purchaseState, missingLabels)}
      </p>
      <div className={styles.purchaseButtons}>
        <Button size="lg" fullWidth disabled={blocked} onClick={onAdd} data-testid="add-to-bag">
          {ADD_LABELS[purchaseState.status]}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          iconStart={Heart}
          aria-pressed={wishlisted}
          className={styles.wishlistButton}
          data-selected={wishlisted}
          onClick={() => onToggleWishlist(!wishlisted)}
          data-testid="pdp-wishlist"
        >
          {wishlisted ? 'Saved' : 'Save'}
          <span className="visually-hidden"> {productName} to wishlist</span>
        </Button>
      </div>
      <div className={styles.confirmationSlot} aria-live="polite" aria-atomic="true">
        {confirmation && (
          <p
            key={confirmation.key}
            className={styles.confirmation}
            data-status={confirmation.status}
            data-testid="bag-confirmation"
          >
            {confirmation.status !== 'limit' && <Icon icon={CircleCheck} size={18} />}
            <span>{confirmation.message}</span>
          </p>
        )}
      </div>
      {confirmation && onViewBag && (
        <button
          type="button"
          className={styles.viewBag}
          onClick={onViewBag}
          aria-haspopup="dialog"
          data-testid="view-bag"
        >
          View bag
        </button>
      )}
    </div>
  );
});

export default ProductPurchaseActions;
