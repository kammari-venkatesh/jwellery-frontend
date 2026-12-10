import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Alert, EmptyState, ErrorState, StatusIndicator } from '../components/feedback/States';
import { ToastProvider, useToast } from '../components/feedback/Toast';

function ToastTrigger() {
  const toast = useToast();
  return (
    <>
      <button type="button" onClick={() => toast.show('Added to your bag.', { tone: 'success' })}>
        success
      </button>
      <button type="button" onClick={() => toast.show('Could not update.', { tone: 'error' })}>
        error
      </button>
    </>
  );
}

describe('Toast', () => {
  it('renders into persistent polite and assertive live regions', async () => {
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );
    const polite = screen.getByRole('status');
    const assertive = screen.getByRole('alert');
    expect(polite).toHaveAttribute('aria-live', 'polite');
    expect(assertive).toHaveAttribute('aria-live', 'assertive');

    await userEvent.click(screen.getByRole('button', { name: 'success' }));
    expect(within(polite).getByText('Added to your bag.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'error' }));
    expect(within(assertive).getByText('Could not update.')).toBeInTheDocument();
    expect(within(polite).getAllByRole('button', { name: 'Dismiss notification' })).toHaveLength(1);
  });
});

describe('Alert, states and status', () => {
  it('error alerts are assertive; info alerts are polite', () => {
    render(
      <>
        <Alert tone="error" title="Payment failed" />
        <Alert tone="info" title="Engraving available" />
      </>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Payment failed');
    expect(screen.getByRole('status')).toHaveTextContent('Engraving available');
  });

  it('empty and error states expose headings and actions', () => {
    render(
      <>
        <EmptyState
          title="Your wishlist is empty"
          actions={<button type="button">Discover</button>}
        />
        <ErrorState title="Could not load" />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Your wishlist is empty' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
  });

  it('status indicator carries meaning in text', () => {
    render(<StatusIndicator tone="success">In stock</StatusIndicator>);
    expect(screen.getByText('In stock')).toBeInTheDocument();
  });
});
