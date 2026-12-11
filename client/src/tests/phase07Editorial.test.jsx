import { render, screen } from '@testing-library/react';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import { BrandExperience, BrandStory, LifestyleGallery } from '../components/homepage';
import { MotionProvider } from '../components/motion';
import { routes } from '../routes/routes.jsx';

const UNVERIFIED_CLAIM_PATTERN =
  /hallmark|gia|igi|certified diamond|free shipping|free returns|lifetime warranty|24\/7|founded in|artisan|since 19|since 20|@ayra|followers|customer review/i;

describe('Phase 07 — Brand Story, Customer Trust & Lifestyle Gallery', () => {
  it('renders Brand Story with editorial copy, link and no duplicate banner landmark', () => {
    render(
      <MemoryRouter>
        <MotionProvider>
          <BrandStory />
        </MotionProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: /Beauty in Every Detail\./i }),
    ).toBeTruthy();
    expect(screen.getByText(/Behind the Beauty/i)).toBeTruthy();
    const link = screen.getByRole('link', { name: /Discover Our Story/i });
    expect(link.getAttribute('href')).toBe('/story');
    expect(screen.queryByRole('banner')).toBeNull();
  });

  it('renders four neutral trust information pillars without fabricated claims or policy numbers', () => {
    const { container } = render(
      <MemoryRouter>
        <MotionProvider>
          <BrandExperience />
        </MotionProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: /The Details That Matter\./i }),
    ).toBeTruthy();
    expect(screen.getByText('Quality & Materials')).toBeTruthy();
    expect(screen.getByText('Delivery & Packaging')).toBeTruthy();
    expect(screen.getByText('Shopping & Payments')).toBeTruthy();
    expect(screen.getByText('Personal Assistance')).toBeTruthy();

    expect(container.textContent).not.toMatch(UNVERIFIED_CLAIM_PATTERN);
    expect(screen.getAllByRole('link')).toHaveLength(4);
    expect(screen.queryByRole('banner')).toBeNull();
  });

  it('renders four lifestyle gallery portraits without social handles or duplicate banners', () => {
    const { container } = render(
      <MemoryRouter>
        <MotionProvider>
          <LifestyleGallery />
        </MotionProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 2, name: /The Art of Wearing\./i })).toBeTruthy();
    expect(screen.getByRole('region', { name: /The Art of Wearing\. lookbook/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Explore the Edit/i }).getAttribute('href')).toBe(
      '/lookbook',
    );
    expect(screen.getAllByRole('img')).toHaveLength(4);
    expect(container.textContent).not.toMatch(UNVERIFIED_CLAIM_PATTERN);
    expect(screen.queryByRole('banner')).toBeNull();
  });

  it('resolves Phase 07 story, trust and lookbook routes to the Phase 13 pages', async () => {
    for (const [path, heading] of [
      ['/story', /Beauty in Every Detail\./i],
      ['/care', /Quality, Materials & Care/i],
      ['/shipping-info', /Delivery & Packaging/i],
      ['/payment-info', /Shopping & Payments/i],
      ['/assistance', /Personal Assistance/i],
      ['/lookbook', /Style Edit & Lookbook/i],
    ]) {
      // Data router, as in production (the storefront layout mounts ScrollRestoration).
      const router = createMemoryRouter(routes, { initialEntries: [path] });
      const { unmount } = render(
        <MotionProvider>
          <RouterProvider router={router} />
        </MotionProvider>,
      );
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeTruthy();
      unmount();
    }
  });
});
