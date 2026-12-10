import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import {
  ProductCard,
  ProductPrice,
  ProductQuickView,
  QuantitySelector,
  SizeSelector,
  VariantSelector,
} from '../components/commerce';
import { mockMetals, mockProducts, mockSizes } from '../data/mock/catalogue.js';

const [ring, necklace, , bracelet] = mockProducts;

describe('ProductCard', () => {
  it('links the title, shows category, formatted price and secondary image as decorative', () => {
    const { container } = render(<ProductCard product={ring} href="/p/ring" />);
    expect(screen.getByText(ring.category)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: ring.name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: ring.name })).toHaveAttribute('href', '/p/ring');
    expect(screen.getByText('₹1,85,000')).toBeInTheDocument();
    expect(screen.getByText(ring.variantNote)).toBeInTheDocument();
    const images = container.querySelectorAll('img');
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute('alt', ring.images[0].alt);
    expect(images[1]).toHaveAttribute('alt', '');
  });

  it('toggles the wishlist with aria-pressed and a product-specific label', async () => {
    const onChange = vi.fn();
    render(<ProductCard product={ring} onWishlistChange={onChange} />);
    const button = screen.getByRole('button', { name: `Add ${ring.name} to wishlist` });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(
      screen.getByRole('button', { name: `Remove ${ring.name} from wishlist` }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens quick view with the product', async () => {
    const onQuickView = vi.fn();
    render(<ProductCard product={ring} onQuickView={onQuickView} />);
    await userEvent.click(screen.getByRole('button', { name: `Quick view: ${ring.name}` }));
    expect(onQuickView).toHaveBeenCalledWith(ring);
  });

  it('states unavailability in text and offers no quick view', () => {
    render(<ProductCard product={bracelet} onQuickView={() => {}} />);
    const card = screen.getByRole('article');
    expect(within(card).getByText('Currently unavailable')).toBeInTheDocument();
    expect(card).toHaveAttribute('data-unavailable', 'true');
    expect(screen.queryByRole('button', { name: /quick view/i })).not.toBeInTheDocument();
  });

  it('renders a hidden skeleton while loading', () => {
    const { container } = render(<ProductCard product={ring} loading />);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('ProductPrice', () => {
  it('labels sale and original prices for assistive technology', () => {
    render(<ProductPrice amount={necklace.price} compareAt={necklace.compareAtPrice} />);
    expect(screen.getByText('Sale price')).toBeInTheDocument();
    expect(screen.getByText(/original price/)).toBeInTheDocument();
    expect(screen.getByText('₹1,12,000').tagName).toBe('S');
  });
});

describe('QuantitySelector', () => {
  function Harness() {
    const [value, setValue] = useState(1);
    return <QuantitySelector value={value} onChange={setValue} max={3} />;
  }

  it('steps within bounds and disables buttons at the limits', async () => {
    render(<Harness />);
    const input = screen.getByRole('spinbutton', { name: 'Quantity' });
    const decrease = screen.getByRole('button', { name: 'Decrease quantity' });
    const increase = screen.getByRole('button', { name: 'Increase quantity' });
    expect(decrease).toBeDisabled();
    await userEvent.click(increase);
    await userEvent.click(increase);
    expect(input).toHaveValue(3);
    expect(increase).toBeDisabled();
    await userEvent.click(decrease);
    expect(input).toHaveValue(2);
  });
});

describe('Variant and size selectors', () => {
  it('are radio groups that show the current selection and mark unavailable options', async () => {
    function Harness() {
      const [metal, setMetal] = useState('yellow');
      const [size, setSize] = useState('7');
      return (
        <>
          <VariantSelector options={mockMetals} value={metal} onChange={setMetal} />
          <SizeSelector options={mockSizes} value={size} onChange={setSize} />
        </>
      );
    }
    render(<Harness />);
    const metal = screen.getByRole('group', { name: /metal/i });
    expect(within(metal).getByRole('radio', { name: 'Yellow gold' })).toBeChecked();
    await userEvent.click(within(metal).getByRole('radio', { name: 'Rose gold' }));
    expect(within(metal).getByRole('radio', { name: 'Rose gold' })).toBeChecked();
    expect(metal).toHaveAccessibleName(/rose gold/i);
    expect(within(metal).getByRole('radio', { name: 'Platinum (unavailable)' })).toBeDisabled();

    const size = screen.getByRole('group', { name: /ring size/i });
    expect(within(size).getByRole('radio', { name: '11 (unavailable)' })).toBeDisabled();
  });
});

describe('ProductQuickView', () => {
  it('shows sample price, mock variants, and a product-details link inside an accessible modal', async () => {
    const onClose = vi.fn();
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <ProductQuickView product={ring} onClose={onClose} />,
        },
        { path: '/products/*', element: <p>Details</p> },
      ],
      { initialEntries: ['/'] },
    );
    render(<RouterProvider router={router} />);
    const dialog = screen.getByRole('dialog', { name: ring.name });
    expect(within(dialog).getByText('₹1,85,000')).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: /view product details/i })).toHaveAttribute(
      'href',
      '/products/demo-ring-01',
    );
    expect(within(dialog).getByRole('group', { name: /metal/i })).toBeInTheDocument();
    await userEvent.click(within(dialog).getAllByRole('button', { name: 'Close' }).at(-1));
    expect(onClose).toHaveBeenCalled();
  });
});
