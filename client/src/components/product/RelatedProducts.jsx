import ProductShelf from './ProductShelf.jsx';

/** "Complete the Look": deterministic catalogue relations (see services/product/relatedProducts). */
export default function RelatedProducts({ products }) {
  return (
    <ProductShelf
      eyebrow="Perfectly Paired"
      heading="Complete the Look."
      products={products}
      testId="related-products"
    />
  );
}
