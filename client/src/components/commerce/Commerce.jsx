import { useState } from 'react';
import { ArrowRight, Heart, ImageOff, Minus, Plus } from 'lucide-react';
import { Link, useInRouterContext } from 'react-router';

import { formatPrice } from '../../utils/formatPrice.js';
import { Skeleton } from '../feedback/States/States.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import IconButton from '../ui/IconButton.jsx';

import styles from './commerce.module.css';

/** Primary image plus optional secondary image revealed on hover/focus (pointer devices). */
export function ProductImage({
  primary,
  secondary,
  ratio = '4 / 5',
  priority = false,
  showSecondary = false,
}) {
  return (
    <div
      className={styles.media}
      data-has-secondary={Boolean(secondary)}
      data-show-secondary={showSecondary && Boolean(secondary)}
      style={{ '--ratio': ratio }}
    >
      {primary ? (
        <img
          className={styles.primary}
          src={primary.src}
          alt={primary.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      ) : (
        <span
          className={styles.mediaPlaceholder}
          role="img"
          aria-label="Photography in preparation"
        >
          <Icon icon={ImageOff} size={24} />
          <span className={styles.mediaPlaceholderLabel}>Photography in preparation</span>
        </span>
      )}
      {secondary && (
        // Decorative duplicate view: the primary alt already describes the product.
        <img
          className={styles.secondary}
          src={secondary.src}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  );
}

/** INR price in Inter. Sale prices expose both values to assistive technology in words. */
export function ProductPrice({ amount, compareAt, size = 'md', note, from = false }) {
  const onSale = Number.isInteger(compareAt) && compareAt > amount;
  return (
    <p className={styles.price} data-size={size} style={{ margin: 0 }}>
      {from && <span>From </span>}
      {onSale ? (
        <>
          <span className="visually-hidden">Sale price</span>
          <span>{formatPrice(amount)}</span>
          <span className="visually-hidden">, original price</span>
          <s className={styles.compareAt}>{formatPrice(compareAt)}</s>
        </>
      ) : (
        <span>{formatPrice(amount)}</span>
      )}
      {note && <span className={styles.priceNote}>{note}</span>}
    </p>
  );
}

export function ProductLabel({ children, tone = 'default' }) {
  return (
    <span className={styles.label} data-tone={tone}>
      {children}
    </span>
  );
}

/** Toggle: aria-pressed + filled icon + label text change (not colour alone). */
export function WishlistButton({
  productName,
  selected,
  onToggle,
  variant = 'surface',
  size = 'md',
}) {
  return (
    <IconButton
      icon={Heart}
      label={selected ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      pressed={selected}
      variant={variant}
      size={size}
      className={styles.wishlist}
      onClick={() => onToggle?.(!selected)}
    />
  );
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 10,
  label = 'Quantity',
  itemName,
  disabled = false,
}) {
  // With several steppers on one page (bag lines), `itemName` keeps each button's name unique.
  const suffix = itemName ? ` of ${itemName}` : '';
  const clamp = (next) => Math.min(max, Math.max(min, next));
  return (
    <div className={styles.quantity} role="group" aria-label={label}>
      <IconButton
        icon={Minus}
        label={`Decrease quantity${suffix}`}
        size="md"
        disabled={disabled || value <= min}
        onClick={() => onChange(clamp(value - 1))}
      />
      <input
        className={styles.quantityValue}
        type="number"
        inputMode="numeric"
        aria-label={label}
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          const next = parseInt(event.target.value, 10);
          if (!Number.isNaN(next)) onChange(clamp(next));
        }}
      />
      <IconButton
        icon={Plus}
        label={`Increase quantity${suffix}`}
        size="md"
        disabled={disabled || value >= max}
        onClick={() => onChange(clamp(value + 1))}
      />
    </div>
  );
}

function OptionGroup({ legend, name, options, value, onChange, renderOption }) {
  const selected = options.find((option) => option.value === value);
  return (
    <fieldset className={styles.options}>
      <legend className={styles.optionsLegend}>
        {legend}
        {selected && <span className={styles.optionsSelected}>{selected.label}</span>}
      </legend>
      <div className={styles.optionList}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              className={styles.optionInput}
              name={name}
              value={option.value}
              checked={value === option.value}
              disabled={option.disabled}
              aria-label={option.disabled ? `${option.label} (unavailable)` : option.label}
              onChange={() => onChange(option.value)}
            />
            {renderOption(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Metal/colour variants as native radio swatches (arrow keys move between options). */
export function VariantSelector({ legend = 'Metal', name = 'variant', options, value, onChange }) {
  return (
    <OptionGroup
      legend={legend}
      name={name}
      options={options}
      value={value}
      onChange={onChange}
      renderOption={(option) => (
        <span className={styles.swatch} aria-hidden="true">
          <span className={styles.swatchColor} style={{ '--swatch': option.swatch }} />
        </span>
      )}
    />
  );
}

export function SizeSelector({ legend = 'Ring size', name = 'size', options, value, onChange }) {
  return (
    <OptionGroup
      legend={legend}
      name={name}
      options={options}
      value={value}
      onChange={onChange}
      renderOption={(option) => (
        <span className={styles.sizeChip} aria-hidden="true">
          {option.label}
        </span>
      )}
    />
  );
}

/**
 * Card title link. In-app paths (`/…`) render a router <Link> — a real <a href>, so new-tab,
 * middle-click and keyboard behaviour stay native, but a plain click navigates client-side
 * without a document reload. Outside a router (isolated unit renders) or for external/hash
 * targets it falls back to a plain <a>.
 */
function CardLink({ href, className, children }) {
  const inRouter = useInRouterContext();
  if (inRouter && typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link className={className} to={href}>
        {children}
      </Link>
    );
  }
  return (
    <a className={className} href={href}>
      {children}
    </a>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <Skeleton ratio="4 / 5" width="100%" />
      <div className={styles.skeletonText}>
        <Skeleton shape="text" width="70%" />
        <Skeleton shape="text" width="45%" />
        <Skeleton shape="text" width="30%" />
      </div>
    </div>
  );
}

/**
 * Product card. Title link is the single tab stop for navigation (its ::after stretches over the
 * card); wishlist and quick view are separate, focusable controls layered above it.
 */
export function ProductCard({
  product,
  href,
  wishlisted: wishlistedProp,
  onWishlistChange,
  onQuickView,
  loading = false,
  headingLevel: H = 'h3',
  priority = false,
  showSecondaryImage = false,
  showCompareAt = true,
}) {
  const [internalWishlisted, setInternalWishlisted] = useState(false);
  if (loading) return <ProductCardSkeleton />;

  const wishlisted = wishlistedProp ?? internalWishlisted;
  const [primary, secondary] = product.images;
  const unavailable = !product.available;
  const targetHref = href ?? product.href ?? '#';

  return (
    <article className={styles.card} data-unavailable={unavailable}>
      <div className={styles.cardMediaWrap}>
        <ProductImage
          primary={primary}
          secondary={secondary}
          priority={priority}
          showSecondary={showSecondaryImage}
        />
        {(product.label || unavailable) && (
          <span className={styles.cardLabel}>
            <ProductLabel tone={unavailable ? 'muted' : 'default'}>
              {unavailable ? 'Unavailable' : product.label}
            </ProductLabel>
          </span>
        )}
        <span className={styles.cardWishlist}>
          <WishlistButton
            productName={product.name}
            selected={wishlisted}
            onToggle={(next) => {
              setInternalWishlisted(next);
              onWishlistChange?.(next);
            }}
          />
        </span>
        {onQuickView && !unavailable && (
          <span className={styles.quickView}>
            <Button
              variant="secondary"
              size="sm"
              aria-label={`Quick view: ${product.name}`}
              onClick={() => onQuickView(product)}
            >
              Quick view
            </Button>
          </span>
        )}
      </div>
      <div className={styles.cardBody}>
        {product.category && <p className={styles.cardCategory}>{product.category}</p>}
        <H className={styles.cardTitle}>
          <CardLink className={styles.cardLink} href={targetHref}>
            {product.name}
          </CardLink>
        </H>
        {product.material && <p className={styles.cardMeta}>{product.material}</p>}
        {/* A card named from saved-item metadata has no price yet: none is shown or guessed. */}
        {Number.isInteger(product.price) && (
          <div className={styles.cardPriceRow}>
            <ProductPrice
              amount={product.price}
              compareAt={showCompareAt ? product.compareAtPrice : null}
              from={Number.isInteger(product.priceTo) && product.priceTo > product.price}
              size="sm"
            />
            {product.variantNote && (
              <span className={styles.cardVariant}>{product.variantNote}</span>
            )}
          </div>
        )}
        {unavailable && <span className={styles.unavailableNote}>Currently unavailable</span>}
      </div>
    </article>
  );
}

export function ProductGrid({ columns = 4, label, children }) {
  return (
    <ul className={styles.productGrid} data-columns={columns} aria-label={label} role="list">
      {children}
    </ul>
  );
}

export function CategoryCard({ category, href = '#' }) {
  return (
    <a className={styles.tile} href={href}>
      <span className={styles.tileMedia}>
        <img src={category.image} alt="" loading="lazy" decoding="async" />
      </span>
      <span className={styles.tileName}>
        <span>{category.name}</span>
        <span className={styles.tileCount}>
          {category.count} pieces <Icon icon={ArrowRight} size={14} className={styles.tileArrow} />
        </span>
      </span>
    </a>
  );
}

export function CollectionCard({ collection, href = '#', headingLevel: H = 'h3' }) {
  return (
    <article className={styles.collection}>
      <div className={styles.collectionMedia}>
        <img src={collection.image} alt="" loading="lazy" decoding="async" />
      </div>
      <div className={styles.collectionBody}>
        <p className="text-eyebrow" style={{ margin: 0 }}>
          {collection.eyebrow}
        </p>
        <H className={styles.collectionTitle}>{collection.name}</H>
        <p className={styles.collectionText}>{collection.description}</p>
        <Button variant="text" href={href} iconEnd={ArrowRight}>
          Explore the collection
        </Button>
      </div>
    </article>
  );
}
