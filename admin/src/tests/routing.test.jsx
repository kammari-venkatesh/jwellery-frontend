import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as systemService from '../services/systemService.js';

import { renderRoute } from './renderWithRouter.jsx';

beforeEach(() => {
  vi.spyOn(systemService, 'getHealth').mockResolvedValue({ success: true });
  vi.spyOn(systemService, 'getReadiness').mockResolvedValue({ success: true });
});

describe('admin routing', () => {
  it('renders the foundation screen at the root route', async () => {
    renderRoute('/');

    expect(screen.getByRole('heading', { level: 1, name: 'Jewellery Admin' })).toBeInTheDocument();
    expect(screen.getByText(/Phase 00 · Admin foundation/)).toBeInTheDocument();
    expect(await screen.findAllByText('Available')).toHaveLength(2);
  });

  it('shows the not-found state for unknown routes and links back home', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/does-not-exist');

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Return to home' }));

    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Jewellery Admin' })).toBeInTheDocument();
  });

  it('provides a skip link to the main content', () => {
    renderRoute('/');

    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
  });
});
