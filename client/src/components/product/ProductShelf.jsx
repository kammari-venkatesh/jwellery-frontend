import { useId } from 'react';

import { useWishlist } from '../../state/wishlistStore.js';
import { ProductCard } from '../commerce';
import ProductSectionHeading from '../homepage/products/ProductSectionHeading/ProductSectionHeading.jsx';
import { Container } from '../layout';

import styles from './product.module.css';

/**
 * Product shelf reusing the approved ProductCard (unchanged) and the shared wishlist, so a heart
 * toggled here matches the homepage, listing, search and the main product actions.
 */
export default function ProductShelf({ eyebrow, heading, products, testId }) {
  const headingId = useId();
  const { isWishlisted, setWishlisted } = useWishlist();
  if (products.length === 0) return null;
  return (
    <section className={styles.shelf} aria-labelledby={headingId} data-testid={testId}>
      <Container size="wide">
        {/* Static heading: no reveal animation on the product page. */}
        <div data-revealed="true" className={styles.shelfHeading}>
          <ProductSectionHeading headingId={headingId} eyebrow={eyebrow} heading={heading} />
        </div>
        <ul className={styles.shelfGrid} role="list">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                headingLevel="h3"
                wishlisted={isWishlisted(product.id)}
                onWishlistChange={(next) => setWishlisted(product.id, next)}
                showCompareAt={false}
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
