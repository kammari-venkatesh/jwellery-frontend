import { Link } from 'react-router';

import { ROBOTS_PRIVATE } from '../../config/site.js';
import PageMeta from '../seo/PageMeta.jsx';
import { describeProductError } from '../../services/catalogue/catalogueMessages.js';
import { CATEGORY_OPTIONS } from '../../services/catalogue/filterMeta.js';
import { Skeleton } from '../feedback/States/States.jsx';
import { Container } from '../layout';
import Button from '../ui/Button.jsx';

import styles from './product.module.css';

/**
 * Unknown or malformed product URL. No redirect to another piece: the page says plainly that
 * the piece was not found and offers real recovery routes (all jewellery, categories, search).
 */
/** Loading placeholder for a product page whose record is on its way from the catalogue. */
export function ProductLoading() {
  return (
    <Container size="wide" className={styles.loadingPage}>
      <div className={styles.loadingLayout} aria-busy="true" data-testid="product-loading">
        <p className="visually-hidden" role="status">
          Loading this piece…
        </p>
        <div aria-hidden="true">
          <Skeleton ratio="4 / 5" width="100%" />
        </div>
        <div className={styles.loadingInfo} aria-hidden="true">
          <Skeleton shape="text" width="40%" />
          <Skeleton shape="text" width="75%" />
          <Skeleton shape="text" width="30%" />
          <Skeleton shape="text" width="100%" />
          <Skeleton shape="text" width="90%" />
        </div>
      </div>
    </Container>
  );
}

export default function ProductNotFound({ error = false, errorDetail = null, onRetry }) {
  const errorCopy = error ? describeProductError(errorDetail) : null;
  return (
    <Container size="default" className={styles.notFound}>
      <PageMeta title={error ? 'Piece unavailable' : 'Piece not found'} robots={ROBOTS_PRIVATE} />
      <meta name="robots" content="noindex" />
      <div
        className={styles.notFoundInner}
        data-testid={error ? 'product-load-error' : 'product-not-found'}
      >
        <p className={styles.eyebrow}>{errorCopy ? errorCopy.eyebrow : 'Product not found'}</p>
        <h1 className={styles.notFoundTitle}>
          {errorCopy ? errorCopy.title : 'We could not find this piece.'}
        </h1>
        <p className={styles.notFoundText}>
          {errorCopy
            ? errorCopy.description
            : 'The link may be mistyped, or the piece is no longer part of the collection.'}
        </p>
        {error && onRetry && (
          <p>
            <Button onClick={onRetry}>Try again</Button>
          </p>
        )}
        <nav aria-label="Continue browsing" className={styles.notFoundNav}>
          <Link className={styles.notFoundPrimary} to="/shop">
            Browse all jewellery
          </Link>
          <ul className={styles.notFoundLinks}>
            {CATEGORY_OPTIONS.map((category) => (
              <li key={category.value}>
                <Link className={styles.inlineLink} to={`/shop/${category.value}`}>
                  {category.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className={styles.inlineLink} to="/search">
                Search
              </Link>
            </li>
            <li>
              <Link className={styles.inlineLink} to="/">
                Home
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </Container>
  );
}
