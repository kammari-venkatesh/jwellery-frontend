import MetalSwatches from './MetalSwatches.jsx';
import styles from './product.module.css';
import ProductSizeSelector from './ProductSizeSelector.jsx';

/**
 * Renders one control per option axis, in catalogue order: metal swatches, then chips for size,
 * length, finish and any other axis. Data-driven: no option is hardcoded per category.
 */
export default function ProductVariantSelector({
  detail,
  selection,
  onSelect,
  getValueState,
  errors,
  registerGroup,
}) {
  if (detail.options.length === 0) return null;
  const idBase = `pdp-${detail.product.id}`;
  return (
    <div className={styles.variants} data-testid="variant-selector">
      {detail.options.map((option) => {
        const shared = {
          ref: (node) => registerGroup(option.id, node),
          option,
          value: selection[option.id] ?? null,
          onChange: (value) => onSelect(option.id, value),
          getValueState: (value) => getValueState(option.id, value),
          name: `${idBase}-${option.id}`,
        };
        if (option.kind === 'metal') return <MetalSwatches key={option.id} {...shared} />;
        return (
          <ProductSizeSelector
            key={option.id}
            {...shared}
            error={errors[option.id]}
            sizeSystem={detail.sizeSystem}
            productName={detail.product.name}
          />
        );
      })}
    </div>
  );
}
