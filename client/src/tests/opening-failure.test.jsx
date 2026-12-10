import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { CinematicHero } from '../components/homepage';
import { OpeningExperience } from '../components/intro';

// Initialization failure: the overlay chunk cannot be loaded (network error, bad deploy).
vi.mock('../components/intro/OpeningOverlay.jsx', () => {
  throw new Error('chunk failed to load');
});

beforeEach(() => {
  window.sessionStorage.clear();
});

it('reveals the site at once when the opening cannot initialise', async () => {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <OpeningExperience force>
            <CinematicHero />
          </OpeningExperience>
        ),
      },
    ],
    { initialEntries: ['/'] },
  );
  render(<RouterProvider router={router} />);
  expect(screen.getByTestId('cinematic-hero')).toHaveAttribute('data-held', 'true');
  await waitFor(() =>
    expect(screen.getByTestId('cinematic-hero')).toHaveAttribute('data-held', 'false'),
  );
  expect(screen.queryByTestId('opening-cover')).not.toBeInTheDocument();
  expect(screen.queryByTestId('opening-experience')).not.toBeInTheDocument();
  expect(document.body.style.overflow).toBe('');
});
