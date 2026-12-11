import { Link } from 'react-router';

import { MAX_LINE_QUANTITY } from '../../state/bagStore.js';
import { formatPrice } from '../../utils/formatPrice.js';
import { QuantitySelector } from '../commerce/Commerce.jsx';

import styles from './bag.module.css';

const STATUS_NOTES = {
  unavailable: 'Currently unavailable. Remove it to continue to checkout.',
  removed: 'This piece is no longer part of the collection. Remove it to continue to checkout.',
  pending: 'Checking the current price and availability…',
  unverified:
    'We could not confirm this piece’s current price and availability just now. It stays in your bag.',
};

/**
 * One bag line, shared by the drawer (`layout="compact"`) and the bag page (`layout="page"`).
 * Prices are the current catalogue prices for this variant (integer paise), never stored ones.
 */
export default function BagLineItem({
  item,
  layout = 'page',
  headingLevel: H = 'h3',
  onQuantityChange,
  onRemove,
  onMoveToWishlist,
  onNavigate,
}) {
  const { name, summary, image, href, unitPrice, lineTotal, status, line, limitedTo, busy } = item;
  const note = limitedTo !== null && limitedTo !== undefined ? null : STATUS_NOTES[status];
  return (
    <li
      className={styles.line}
      data-layout={layout}
      data-status={status}
      data-testid="bag-line"
      aria-busy={busy ? 'true' : undefined}
    >
      <div className={styles.lineMedia}>
        {image ? (
          <img src={image.src} alt="" loading="lazy" decoding="async" width="600" height="750" />
        ) : null}
      </div>
      <div className={styles.lineBody}>
        <div className={styles.lineHead}>
          <H className={styles.lineName}>
            {href ? (
              <Link to={href} className={styles.lineLink} onClick={onNavigate}>
                {name}
              </Link>
            ) : (
              name
            )}
          </H>
          {lineTotal !== null && status === 'available' && (
            <p className={styles.lineTotal} data-testid="bag-line-total">
              <span className="visually-hidden">Line subtotal: </span>
              {formatPrice(lineTotal)}
            </p>
          )}
        </div>
        {summary && <p className={styles.lineMeta}>{summary}</p>}
        {unitPrice !== null && (
          <p className={styles.lineMeta}>
            <span className="visually-hidden">Unit price: </span>
            {formatPrice(unitPrice)} each
          </p>
        )}
        {note && (
          <p className={styles.lineNote} data-testid="bag-line-note">
            {note}
          </p>
        )}
        {limitedTo !== null && limitedTo !== undefined && (
          <p className={styles.lineAlert} data-testid="bag-line-stock">
            {limitedTo > 0
              ? `Only ${limitedTo} available. Reduce the quantity to ${limitedTo} or remove it to continue to checkout.`
              : 'Now sold out. Remove it to continue to checkout.'}
          </p>
        )}
        {item.priceChanged && (
          <p className={styles.lineAlert} data-testid="bag-line-price-changed">
            The price has changed since you added this piece. The current price is shown.
          </p>
        )}
        <div className={styles.lineActions}>
          {status === 'available' && (
            <QuantitySelector
              value={line.quantity}
              min={1}
              max={MAX_LINE_QUANTITY}
              label={`Quantity, ${name}`}
              itemName={name}
              onChange={(quantity) => onQuantityChange(item, quantity)}
            />
          )}
          {limitedTo > 0 && (
            <button
              type="button"
              className={styles.textAction}
              disabled={busy}
              onClick={() => onQuantityChange(item, limitedTo)}
            >
              Reduce to {limitedTo}
            </button>
          )}
          <div className={styles.lineLinks}>
            {item.product && onMoveToWishlist && (
              <button
                type="button"
                disabled={busy}
                className={styles.textAction}
                onClick={() => onMoveToWishlist(item)}
                aria-label={`Move to Wishlist: ${name}`}
              >
                Move to Wishlist
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              className={styles.textAction}
              onClick={() => onRemove(item)}
              aria-label={`Remove: ${name}`}
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
