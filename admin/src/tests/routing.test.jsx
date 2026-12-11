import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as systemService from '../services/systemService.js';

import { renderRoute } from './renderWithRouter.jsx';

beforeEach(() => {
  vi.spyOn(systemService, 'getHealth').mockResolvedValue({ success: true });
  vi.spyOn(systemService, 'getReadiness').mockResolvedValue({ success: true });
});

describe('admin shell and routing', () => {
  it('renders the Overview workspace and navigation shell when authenticated', async () => {
    renderRoute('/');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'AYRA Catalogue & Operations Overview',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Workspace sections' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Products' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Categories' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Collections' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inventory' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Media Library' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Settings' })).toBeInTheDocument();
    expect(await screen.findAllByText('Available')).toHaveLength(2);
  });

  it('toggles responsive navigation menu and closes with Escape', async () => {
    const user = userEvent.setup();
    renderRoute('/');

    const menuBtn = await screen.findByRole('button', { name: 'Open navigation menu' });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuBtn);
    expect(menuBtn).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Escape}');
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
  });

  it('signs out cleanly back to /login', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/');

    await user.click(await screen.findByRole('button', { name: 'Sign out' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(
      await screen.findByRole('button', { name: 'Sign In to Operations' }),
    ).toBeInTheDocument();
  });

  it('shows the not-found state for unknown authenticated routes and links home', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/does-not-exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Return to home' }));
    expect(router.state.location.pathname).toBe('/');
  });

  it('provides a skip link to main content', async () => {
    renderRoute('/');

    expect(await screen.findByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
  });
});
