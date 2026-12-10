import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DESIGN_SYSTEM_ENABLED } from '../routes/routes.jsx';

import { renderRoute } from './renderWithRouter.jsx';

describe('/design-system route', () => {
  it('is enabled in development and renders all 27 sections', async () => {
    expect(DESIGN_SYSTEM_ENABLED).toBe(true);
    renderRoute('/design-system');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Design system' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('[data-ds-section]')).toHaveLength(27);
    expect(screen.getByRole('navigation', { name: 'Design system sections' })).toBeInTheDocument();
  });
});
