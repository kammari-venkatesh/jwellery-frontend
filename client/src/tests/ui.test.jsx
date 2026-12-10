import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShoppingBag } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';

import { Button, IconButton } from '../components/ui';
import { formatPrice } from '../utils/formatPrice.js';

describe('Button', () => {
  it('defaults to type="button" so it never submits a form by accident', () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Add to bag</Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Add to bag' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('submits only when type="submit" is explicit', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Send</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('loading state stays focusable, is busy, announces progress and ignores clicks', async () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingLabel="Adding to bag" onClick={onClick}>
        Add to bag
      </Button>,
    );
    const button = screen.getByRole('button', { name: /add to bag/i });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Adding to bag');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disabled uses the native attribute', () => {
    render(<Button disabled>Unavailable</Button>);
    expect(screen.getByRole('button', { name: 'Unavailable' })).toBeDisabled();
  });

  it('renders a link when href is given', () => {
    render(<Button href="/collections">Explore</Button>);
    expect(screen.getByRole('link', { name: 'Explore' })).toHaveAttribute('href', '/collections');
  });

  it('exposes variant and size for styling', () => {
    render(
      <Button variant="destructive" size="lg">
        Delete
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveAttribute('data-variant', 'destructive');
    expect(button).toHaveAttribute('data-size', 'lg');
  });
});

describe('IconButton', () => {
  it('uses the label as its accessible name and hides the glyph', () => {
    const { container } = render(<IconButton icon={ShoppingBag} label="Open bag" />);
    expect(screen.getByRole('button', { name: 'Open bag' })).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('exposes toggle state with aria-pressed', () => {
    render(<IconButton icon={ShoppingBag} label="Wishlist" pressed />);
    expect(screen.getByRole('button', { name: 'Wishlist' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

describe('formatPrice', () => {
  it('formats integer paise as INR with Indian digit grouping', () => {
    expect(formatPrice(18500000)).toBe('₹1,85,000');
    expect(formatPrice(42000000)).toBe('₹4,20,000');
    expect(formatPrice(125000)).toBe('₹1,250');
  });

  it('rejects non-integer amounts', () => {
    expect(() => formatPrice(12.5)).toThrow(TypeError);
  });
});
