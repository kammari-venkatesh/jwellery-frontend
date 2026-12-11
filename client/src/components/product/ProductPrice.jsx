import { useState } from 'react';

import { isLiveCatalogue } from '../../services/catalogue/source.js';
import { formatPrice } from '../../utils/formatPrice.js';

import styles from './product.module.css';

/**
 * Variant-aware price in Inter (integer paise → INR, same formatter as the catalogue).
 * `kind: 'from'` prefixes "From" while the selection still spans different prices.
 * Changes after the first render are announced politely; the first render is not.
 */
/** The "Illustrative price" note belongs to the development mock only; live prices are the catalogue's. */
const DEFAULT_NOTE = !isLiveCatalogue;

export default function ProductPrice({
  price,
  size = 'lg',
  showNote = DEFAULT_NOTE,
  announce = true,
}) {
  const text = `${price.kind === 'from' ? 'From ' : ''}${formatPrice(price.amount)}`;
  const [announcedText, setAnnouncedText] = useState(text);
  const [announcement, setAnnouncement] = useState('');
  if (announcedText !== text) {
    setAnnouncedText(text);
    if (announce) setAnnouncement(`Price ${text}`);
  }

  return (
    <div className={styles.priceBlock} data-size={size}>
      <p className={styles.price} data-testid={size === 'lg' ? 'product-price' : undefined}>
        {text}
      </p>
      {!isLiveCatalogue && showNote && <p className={styles.priceNote}>Illustrative price</p>}
      {announce && (
        <p className="visually-hidden" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      )}
    </div>
  );
}
