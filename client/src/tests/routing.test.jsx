import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { matchRoutes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { listDestinations, primaryNavigation } from '../config/navigation.js';
import { routes } from '../routes/routes.jsx';

import { renderRoute } from './renderWithRouter.jsx';

describe('customer routing', () => {
  it('renders the storefront homepage with the header and the cinematic hero', () => {
    renderRoute('/');

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Elegance Beyond Time.' })).toBeVisible();
    expect(document.title).toBe('Ayra Artificial Jewellery');
  });

  it('no longer shows the technical foundation screen on the homepage', () => {
    renderRoute('/');

    expect(screen.queryByText(/Phase 00/)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'System status' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Approved colour palette' }),
    ).not.toBeInTheDocument();
  });

  it('shows the not-found state for unknown routes, inside the storefront, and links home', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/does-not-exist');

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Return to home' }));

    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Elegance Beyond Time.' })).toBeVisible();
  });

  it('provides a skip link to the main content', () => {
    renderRoute('/');

    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
  });

  it('resolves every configured navigation destination to an honest preview page', () => {
    for (const { to } of listDestinations()) {
      const matches = matchRoutes(routes, to);
      const leaf = matches?.at(-1)?.route;
      expect(leaf?.path, `route for ${to}`).not.toBe('*');
      expect(leaf, `route for ${to}`).toBeTruthy();
    }
    expect(primaryNavigation.map((item) => item.label)).toEqual([
      'New Arrivals',
      'Rings',
      'Earrings',
      'Necklaces',
      'Bracelets',
      'Collections',
      'Gifting',
    ]);
  });

  it('category routes resolve to the Phase 09 product listing page', async () => {
    renderRoute('/shop/rings/solitaire');

    const page = await screen.findByTestId('product-listing-page');
    expect(within(page).getByRole('heading', { level: 1, name: 'Solitaire Rings' })).toBeVisible();
    expect(document.title).toMatch(/^Solitaire Rings · /);
  });

  it('deferred content and product detail pages still show an honest preview screen', () => {
    renderRoute('/care');

    const page = screen.getByTestId('preview-page');
    expect(within(page).getByRole('heading', { level: 1, name: /Quality/ })).toBeVisible();
    expect(within(page).getByText('Coming soon')).toBeVisible();
  });

  it('account, wishlist and bag destinations do not simulate sign-in or a basket', () => {
    renderRoute('/account');
    expect(
      screen.getByText('Customer accounts and sign-in are not available yet.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('keeps the design system outside the storefront chrome', async () => {
    renderRoute('/design-system');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Design system' }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('site-header')).not.toBeInTheDocument();
  });
});
