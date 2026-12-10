import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

import { mockMetals, mockSizes } from '../../data/mock/catalogue.js';
import { Grid, Stack } from '../layout';
import { Modal } from '../overlays';
import Button from '../ui/Button.jsx';

import { ProductImage, ProductPrice, SizeSelector, VariantSelector } from './Commerce.jsx';
import styles from './commerce.module.css';

/**
 * Accessible Quick View modal built on Modal (focus trap, Escape key, scroll lock).
 * Displays illustrative sample variants, pricing and a direct product-details link.
 */
export function ProductQuickView({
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
