import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

import { mockMetals, mockSizes } from '../../data/mock/catalogue.js';
import { useProductDetail } from '../../hooks/useCatalogueProducts.js';
import { isLiveCatalogue } from '../../services/catalogue/source.js';
import { Grid, Stack } from '../layout';
import { Modal } from '../overlays';
import Button from '../ui/Button.jsx';

import { ProductImage, ProductPrice, SizeSelector, VariantSelector } from './Commerce.jsx';
import styles from './commerce.module.css';

/**
 * Accessible Quick View modal built on Modal (focus trap, Escape key, scroll lock).
 * Displays illustrative sample variants, pricing and a direct product-details link.
 */
/**
 * Live catalogue Quick View: the card's own data at once, then the product record (shared cache
 * with the product page, so opening the page afterwards needs no second request) for the real
 * option values. Choosing and adding happen on the product page, where every combination and
 * its availability is resolved.
 */
function LiveQuickViewBody({ product }) {
  const response = useProductDetail(product.slug);
  const detail = response.status === 'success' ? response.data : null;
  const ranged = Number.isInteger(product.priceTo) && product.priceTo > product.price;
  return (
    <Grid columns={{ base: 1, md: 2 }}>
      <ProductImage primary={product.images[0]} secondary={product.images[1]} />
      <Stack gap={5}>
        {product.category && <p className={styles.quickViewCategory}>{product.category}</p>}
        <ProductPrice
          amount={product.price}
          from={ranged}
          size="lg"
          note="Inclusive of all taxes"
        />
        <p className={styles.quickViewCategory}>
          {product.available ? 'Available to order' : 'Currently unavailable'}
        </p>
        {response.status === 'loading' && (
          <p className={styles.quickViewCategory} role="status">
            Loading options…
          </p>
        )}
        {detail && detail.options.length > 0 && (
          <dl className={styles.quickViewOptions} data-testid="quick-view-options">
            {detail.options.map((option) => (
              <div key={option.id}>
                <dt>{option.label}</dt>
                <dd>{option.values.map((entry) => entry.label).join(', ')}</dd>
              </div>
            ))}
          </dl>
        )}
        {detail?.product.description && <p>{detail.product.description}</p>}
      </Stack>
    </Grid>
  );
}

function LiveProductQuickView({ product, onClose, testId = 'quick-view' }) {
  const detailsPath = product ? `/products/${product.slug}` : '/shop';
  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title={product?.name}
      width="56rem"
      testId={testId}
      footer={
        <>
          <Button variant="text" to={detailsPath} iconEnd={ArrowRight} onClick={onClose}>
            View product details
          </Button>
          <span className={styles.quickViewActions}>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </span>
        </>
      }
    >
      {product && <LiveQuickViewBody product={product} />}
    </Modal>
  );
}

function MockProductQuickView({
  product,
  onClose,
  metals = mockMetals,
  sizes = mockSizes,
  testId = 'quick-view',
  showCompareAt = true,
}) {
  const [metal, setMetal] = useState(metals[0]?.value ?? 'yellow');
  const [size, setSize] = useState(sizes.find((entry) => !entry.disabled)?.value ?? '7');
  const detailsPath =
    product?.href ?? (product?.id ? `/products/${product.id}` : '/products/preview');

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title={product?.name}
      description={product?.material}
      width="56rem"
      testId={testId}
      footer={
        <>
          <Button variant="text" to={detailsPath} iconEnd={ArrowRight} onClick={onClose}>
            View product details
          </Button>
          <span className={styles.quickViewActions}>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button onClick={onClose}>Save sample</Button>
          </span>
        </>
      }
    >
      {product && (
        <Grid columns={{ base: 1, md: 2 }}>
          <ProductImage primary={product.images[0]} secondary={product.images[1]} />
          <Stack gap={5}>
            {product.category && <p className={styles.quickViewCategory}>{product.category}</p>}
            <ProductPrice
              amount={product.price}
              compareAt={showCompareAt ? product.compareAtPrice : null}
              size="lg"
              note="Sample price · Inclusive of all taxes"
            />
            <VariantSelector
              options={metals}
              value={metal}
              onChange={setMetal}
              name={`${testId}-metal`}
            />
            <SizeSelector options={sizes} value={size} onChange={setSize} name={`${testId}-size`} />
          </Stack>
        </Grid>
      )}
    </Modal>
  );
}

export const ProductQuickView = isLiveCatalogue ? LiveProductQuickView : MockProductQuickView;
