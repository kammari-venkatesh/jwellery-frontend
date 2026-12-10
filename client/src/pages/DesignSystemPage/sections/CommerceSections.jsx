import { useState } from 'react';

import {
  CategoryCard,
  CollectionCard,
  ProductCard,
  ProductGrid,
  ProductLabel,
  ProductPrice,
  ProductQuickView,
  QuantitySelector,
  SizeSelector,
  VariantSelector,
} from '../../../components/commerce';
import { Checkbox } from '../../../components/forms';
import { Grid } from '../../../components/layout';
import {
  mockCategories,
  mockCollection,
  mockMetals,
  mockProducts,
  mockSizes,
} from '../../../data/mock/catalogue.js';
import { Code, Demo, DsSection, Row } from '../ds.jsx';
import styles from '../ds.module.css';

const MOCK_NOTE =
  'Local mock data and illustrative editorial photography only: not real inventory or verified prices.';

export function ProductCards() {
  const [quickView, setQuickView] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSecondary, setShowSecondary] = useState(false);

  return (
    <DsSection
      id="product-cards"
      number={11}
      title="Product cards"
      intro={`Borderless editorial presentation across default, wishlisted, sale, unavailable and loading states. ${MOCK_NOTE}`}
      usage={[
        'Pointer devices smoothly crossfade (500ms) to the worn alternate view on hover or keyboard focus; touch devices show the primary frame without hover dependency.',
        'Labels (New, Limited, Made to order) stay brief and editorial; at most one per card.',
        'Quick view opens a lightweight modal with sample variants and a product-details link; it never replaces the product page.',
        'Image frames have a fixed 4:5 ratio, so cards never shift while images load.',
      ]}
      a11y={[
        'The title link is the only navigation tab stop; its hit area stretches over the card.',
        'Wishlist is a toggle button with aria-pressed and a label naming the product.',
        'Sale prices announce “Sale price … original price …”, not just two numbers.',
        'Unavailable is stated in text, not only by fading the image.',
      ]}
    >
      <Demo label="State inspection">
        <Row>
          <Checkbox
            label="Show secondary image (forced hover)"
            checked={showSecondary}
            onChange={(e) => setShowSecondary(e.target.checked)}
          />
          <Checkbox
            label="Loading"
            checked={loading}
            onChange={(e) => setLoading(e.target.checked)}
          />
        </Row>
      </Demo>
      <ProductGrid label="Example products">
        {mockProducts.slice(0, 4).map((product, index) => (
          <li key={product.id}>
            <ProductCard
              product={product}
              loading={loading}
              wishlisted={index === 1 ? true : undefined}
              onQuickView={setQuickView}
              showSecondaryImage={showSecondary}
              priority={index < 2}
            />
          </li>
        ))}
      </ProductGrid>
      <p className="text-caption text-secondary" style={{ margin: 0 }}>
        Card 2 starts wishlisted and on sale · card 4 is unavailable · toggle Loading for skeletons.
      </p>

      <ProductQuickView product={quickView} onClose={() => setQuickView(null)} />
    </DsSection>
  );
}

export function CategoryCards() {
  return (
    <DsSection
      id="category-cards"
      number={12}
      title="Category cards"
      intro={`Navigational tiles for top-level categories. ${MOCK_NOTE}`}
      usage={['Use 2 columns on mobile, 4 on desktop.', 'Name in Marcellus; count in Inter.']}
      a11y={[
        'The whole tile is one link whose name is the category and count; the image is decorative (alt="").',
      ]}
    >
      <Grid columns={{ base: 2, lg: 4 }}>
        {mockCategories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </Grid>
    </DsSection>
  );
}

export function CollectionCards() {
  return (
    <DsSection
      id="collection-cards"
      number={13}
      title="Collection cards"
      intro={`Editorial entry point into a curated collection. ${MOCK_NOTE}`}
      usage={[
        'Stacks on mobile; image and text side by side from 768px.',
        'One per row; pair with product grids below.',
      ]}
      a11y={[
        'The heading names the collection; the link text says where it goes (“Explore the collection”).',
      ]}
    >
      <CollectionCard collection={mockCollection} />
    </DsSection>
  );
}

export function PriceTypography() {
  return (
    <DsSection
      id="price"
      number={14}
      title="Price typography"
      intro="Prices are Inter with tabular lining figures and Indian digit grouping. Marcellus is never used for money."
      usage={[
        'Store and pass integer paise; format only at render with formatPrice().',
        'Sizes: sm in cards, md in lists, lg on product pages.',
        'Show “Inclusive of all taxes” on product pages as a note.',
      ]}
      a11y={['The strike-through compare-at price is labelled in words for screen readers.']}
    >
      <Grid columns={{ base: 1, md: 3 }}>
        <Demo label='size="sm"'>
          <ProductPrice amount={6425000} size="sm" />
        </Demo>
        <Demo label='size="md" · sale'>
          <ProductPrice amount={9650000} compareAt={11200000} />
        </Demo>
        <Demo label='size="lg" · with note'>
          <ProductPrice amount={42000000} size="lg" note="Inclusive of all taxes" />
        </Demo>
      </Grid>
      <Demo label="Labels">
        <Row>
          <ProductLabel>New</ProductLabel>
          <ProductLabel>Limited</ProductLabel>
          <ProductLabel tone="muted">Unavailable</ProductLabel>
        </Row>
      </Demo>
      <p className="text-caption text-secondary" style={{ margin: 0 }}>
        <Code>formatPrice(18500000)</Code> → ₹1,85,000
      </p>
    </DsSection>
  );
}

export function VariantSelectors() {
  const [metal, setMetal] = useState('rose');
  const [size, setSize] = useState('8');
  return (
    <DsSection
      id="variants"
      number={15}
      title="Variant selectors"
      intro="Metal swatches and size chips are native radio groups with custom visuals."
      usage={[
        'The legend shows the current selection in words beside the group name.',
        'Unavailable options stay visible but disabled, with a diagonal strike.',
      ]}
      a11y={[
        'Selected state = charcoal ring / filled chip (shape and contrast, not hue).',
        'Arrow keys move between options; unavailable options are announced as “(unavailable)”.',
      ]}
    >
      <Grid columns={{ base: 1, md: 2 }}>
        <Demo label="VariantSelector" tone="white">
          <VariantSelector options={mockMetals} value={metal} onChange={setMetal} />
        </Demo>
        <Demo label="SizeSelector" tone="white">
          <SizeSelector options={mockSizes} value={size} onChange={setSize} />
        </Demo>
      </Grid>
      <pre className={styles.stateDump}>{`metal: "${metal}"\nsize: "${size}"`}</pre>
    </DsSection>
  );
}

export function QuantitySelectors() {
  const [quantity, setQuantity] = useState(1);
  return (
    <DsSection
      id="quantity"
      number={16}
      title="Quantity selectors"
      intro="Stepper with direct numeric entry, clamped between min and max."
      usage={['Default range 1–10; adjust per product stock rules in later phases.']}
      a11y={[
        'Grouped with an accessible name; buttons are labelled “Decrease/Increase quantity”.',
        'At a limit the corresponding button is disabled.',
      ]}
    >
      <Grid columns={{ base: 1, md: 3 }}>
        <Demo label="Interactive (1–5)">
          <QuantitySelector value={quantity} onChange={setQuantity} max={5} />
        </Demo>
        <Demo label="At minimum">
          <QuantitySelector value={1} onChange={() => {}} />
        </Demo>
        <Demo label="Disabled">
          <QuantitySelector value={2} onChange={() => {}} disabled />
        </Demo>
      </Grid>
      <pre className={styles.stateDump}>{`quantity: ${quantity}`}</pre>
    </DsSection>
  );
}
