import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderRoute } from './renderWithRouter.jsx';

describe('product listing, editor, and variant workspaces', () => {
  it('supports product search, taxonomy cascade filters, clear filters, and pagination', async () => {
    const user = userEvent.setup();
    renderRoute('/catalog/products');

    expect(await screen.findByText('Aurelia Solitaire Ring')).toBeInTheDocument();

    // Pagination Next
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Aria Pavé Crest Bangle')).toBeInTheDocument();

    // Filter by Rings
    await user.selectOptions(screen.getByLabelText('Filter by category'), 'cat-rings');
    expect(await screen.findByText('Lia Contoured Band')).toBeInTheDocument();
    expect(screen.queryByText('Elara Box Chain')).not.toBeInTheDocument();

    // Subcategory enables dynamically
    const subSelect = screen.getByLabelText('Filter by subcategory');
    expect(subSelect).toBeEnabled();
    await user.selectOptions(subSelect, 'sub-rings-bands');
    expect(screen.queryByText('Aurelia Solitaire Ring')).not.toBeInTheDocument();

    // Clear Filters
    await user.click(screen.getAllByRole('button', { name: 'Clear Filters' })[0]);
    expect(await screen.findByText('Aurelia Solitaire Ring')).toBeInTheDocument();
  });

  it('handles empty search state, loading/error states, and archive confirmation dialog', async () => {
    const user = userEvent.setup();
    renderRoute('/catalog/products');

    await user.type(await screen.findByLabelText('Search products'), 'nonexistent-sku-xyz');
    expect(await screen.findByText('No products match these filters')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Clear Filters' })[0]);
    expect(await screen.findByText('Aurelia Solitaire Ring')).toBeInTheDocument();

    // Archive confirmation
    const archiveButtons = screen.getAllByRole('button', { name: 'Archive' });
    await user.click(archiveButtons[0]);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Confirm Archive/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/Preview Action/i);

    // Explicit error state from failing adapter
    renderRoute('/catalog/products', {
      catalogueAdapter: {
        isPreview: false,
        listCategories: vi.fn().mockResolvedValue([]),
        listCollections: vi.fn().mockResolvedValue([]),
        listProducts: vi.fn().mockRejectedValue(new Error('API unreachable')),
      },
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('API unreachable');
  });

  it('validates required Product fields and protects unsaved changes on Cancel', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/catalog/products/new');

    await user.click(await screen.findByRole('button', { name: /Save Draft/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Validation failed/i);

    // Dirty check on Cancel
    await user.type(screen.getByLabelText(/Product Name/i), 'Zara Textured Cuff');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(await screen.findByRole('dialog')).toHaveTextContent(/Discard unsaved changes/i);

    await user.click(screen.getByRole('button', { name: 'Discard Changes' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/catalog/products');
    });
  });

  it('detects duplicate variant optionKey and reserved option names locally', async () => {
    const user = userEvent.setup();
    renderRoute('/catalog/products/demo-ring-01/variants');

    await user.click(await screen.findByRole('button', { name: 'Add Configured Variant' }));
    await user.type(screen.getByLabelText('Finish Option'), 'yellow-gold-tone');
    await user.type(screen.getByLabelText('Size Option'), '12');
    await user.click(screen.getByRole('button', { name: /Save Variant/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Duplicate option combination/i);

    // Test reserved key
    await user.type(screen.getByLabelText('Additional Option Name'), 'length-extra');
    await user.type(screen.getByLabelText('Additional Option Value'), '50');
    await user.click(screen.getByRole('button', { name: /Save Variant/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/reserved keys/i);
  });
});
