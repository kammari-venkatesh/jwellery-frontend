import ProductShelf from './ProductShelf.jsx';

/** Pieces viewed earlier in this session (IDs from sessionStorage). Hidden when empty. */
export default function RecentlyViewedProducts({ products }) {
  return (
    <ProductShelf
      eyebrow="Your Session"
      heading="Recently Viewed."
      products={products}
      testId="recently-viewed"
    />
  );
}
