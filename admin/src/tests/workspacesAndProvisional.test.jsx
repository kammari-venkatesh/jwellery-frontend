import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderRoute } from './renderWithRouter.jsx';

describe('inventory, taxonomy, media library, and provisional routes', () => {
  it('displays missing inventory explicitly and records preview stock adjustments', async () => {
    const user = userEvent.setup();
    renderRoute('/catalog/inventory');

    expect(await screen.findByText('Missing Inventory (Unavailable)')).toBeInTheDocument();
    expect(screen.getByText('Archived Product')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Lookup SKU, product, or variant ID'), 'AYR-R01-YG-12');
    const adjustBtn = await screen.findByRole('button', { name: 'Adjust Stock' });
    await user.click(adjustBtn);

    const stockInput = await screen.findByLabelText(/New availableStock/i);
    await user.clear(stockInput);
    await user.type(stockInput, '19');
    await user.click(screen.getByRole('button', { name: /Apply Local Preview/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/updated locally to 19 units/i);
  });

  it('manages categories (2-level hierarchy) and collections cleanly', async () => {
    const user = userEvent.setup();
    renderRoute('/catalog/categories');

    expect(await screen.findByText('Rings')).toBeInTheDocument();
    expect(screen.getByText(/Solitaire/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Category' }));
    const parentSelect = await screen.findByLabelText('Parent Root Category');
    // Only root categories offered (subcategories never nested inside subcategories)
    expect(parentSelect).not.toHaveTextContent('Solitaire');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    renderRoute('/catalog/collections');
    expect(await screen.findByText('Everyday Gold')).toBeInTheDocument();
  });

  it('renders media library quality metadata without real uploads and keeps Phase 17/Settings safe', async () => {
    const user = userEvent.setup();
    renderRoute('/media');

    expect(await screen.findAllByText(/Mobile Only/i)).not.toHaveLength(0);
    await user.click(screen.getAllByRole('button', { name: 'Inspect' })[0]);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close dialog' }));

    renderRoute('/orders');
    expect(
      await screen.findByText(/Transactional Commerce Storage Unavailable/i),
    ).toBeInTheDocument();

    renderRoute('/customers');
    expect(await screen.findByText(/No Customer Records Exposed/i)).toBeInTheDocument();

    renderRoute('/settings');
    expect(await screen.findByText(/INR \(integer paise precision\)/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Save Settings/i })).not.toBeInTheDocument();
  });
});
