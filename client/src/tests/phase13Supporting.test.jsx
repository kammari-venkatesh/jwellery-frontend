import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { matchRoutes } from 'react-router';
import { describe, expect, it } from 'vitest';

import {
  CLIENT_CARE_LINKS,
  FAQ_GROUPS,
  POLICY_LINKS,
  supportingPages,
} from '../config/supportingPages.js';
import { SIZE_SYSTEMS } from '../data/mock/productDetails.js';
import { SIZE_GUIDE_INSTRUCTIONS } from '../data/sizeGuides.js';
import { routes, SUPPORTING_PATHS } from '../routes/routes.jsx';

import { renderRoute } from './renderWithRouter.jsx';

/** Claims nobody has confirmed: they must not appear on the supporting pages. */
const INVENTED = [
  /free (delivery|shipping)/i,
  /cash on delivery/i,
  /\b\d+[- ]day(s)? (return|exchange|delivery)/i,
  /\bsince (19|20)\d\d/i,
  /founded/i,
  /hand-?crafted|artisan/i,
  /sustainab|ethical|eco-friendly/i,
  /hypoallergenic|nickel-free|tarnish-free|waterproof/i,
  /hallmark|certified|bis /i,
  /\+91[\s-]?\d|@ayra|support@|whatsapp/i,
];

describe('supporting page routes', () => {
  it('every supporting path has content and resolves to a real route', () => {
    expect(SUPPORTING_PATHS.map((path) => `/${path}`).sort()).toEqual(
      Object.keys(supportingPages).sort(),
    );
    for (const { to } of [...CLIENT_CARE_LINKS, ...POLICY_LINKS]) {
      expect(supportingPages[to], to).toBeTruthy();
      expect(matchRoutes(routes, to)?.at(-1)?.route.path).not.toBe('*');
    }
  });

  it.each(Object.entries(supportingPages))(
    '%s renders its heading, breadcrumbs, real links and no invented claims',
    async (path, page) => {
      const { container } = renderRoute(path);
      const content = await screen.findByTestId('content-page');
      expect(within(content).getByRole('heading', { level: 1, name: page.title })).toBeVisible();
      expect(document.title).toMatch(new RegExp(`^${page.title.replace(/[.?]/g, '\\$&')}`));
      expect(within(content).getByRole('navigation', { name: /breadcrumb/i })).toBeVisible();
      for (const link of container.querySelectorAll('a[href]')) {
        expect(link.getAttribute('href')).not.toBe('#');
        expect(link.getAttribute('href')).not.toBe('');
      }
      for (const pattern of INVENTED) expect(content.textContent).not.toMatch(pattern);
      expect(screen.queryByText('Coming soon')).not.toBeInTheDocument();
    },
  );
});

describe('supporting page content', () => {
  it('policy pages are marked as drafts awaiting approval; others are not', async () => {
    renderRoute('/terms');
    expect(await screen.findByTestId('policy-status')).toHaveTextContent(
      'Draft — awaiting approval',
    );
    expect(screen.getByRole('navigation', { name: 'Policies' })).toBeInTheDocument();
  });

  it('client-care pages share the client-care navigation with the current page marked', async () => {
    renderRoute('/returns');
    const nav = await screen.findByRole('navigation', { name: 'Client care' });
    expect(within(nav).getByRole('link', { name: 'Returns & Exchanges' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.queryByTestId('policy-status')).not.toBeInTheDocument();
  });

  it('FAQ groups the questions into accordions that open with the keyboard', async () => {
    const user = userEvent.setup();
    renderRoute('/faq');
    await screen.findByRole('heading', { level: 1, name: 'Frequently Asked Questions' });
    for (const group of FAQ_GROUPS) {
      expect(screen.getByRole('heading', { level: 2, name: group.title })).toBeInTheDocument();
    }
    const question = screen.getByRole('button', { name: 'Can I place an order?' });
    expect(question).toHaveAttribute('aria-expanded', 'false');
    question.focus();
    await user.keyboard('{Enter}');
    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/ordering and payment are not connected/)).toBeVisible();
  });

  it('size guide reuses the product size-guide instructions for every size system', async () => {
    renderRoute('/size-guide');
    await screen.findByRole('heading', { level: 1, name: 'Size Guide' });
    for (const system of Object.values(SIZE_SYSTEMS)) {
      expect(screen.getByRole('heading', { level: 2, name: system.systemName })).toBeVisible();
      for (const step of SIZE_GUIDE_INSTRUCTIONS[system.id]) {
        expect(screen.getByText(step)).toBeInTheDocument();
      }
    }
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('contact form validates locally and never sends or stores the message', async () => {
    const user = userEvent.setup();
    renderRoute('/assistance');
    await screen.findByRole('heading', { level: 1, name: 'Personal Assistance' });
    await user.click(screen.getByRole('button', { name: 'Send Message' }));
    expect(screen.getByTestId('error-summary')).toHaveTextContent('4 fields need attention');
    await waitFor(() => expect(screen.getByRole('textbox', { name: /Full name/ })).toHaveFocus());
    await user.type(screen.getByRole('textbox', { name: /Full name/ }), 'Test Customer');
    await user.type(screen.getByRole('textbox', { name: /Email/ }), 'test@example.com');
    await user.selectOptions(screen.getByRole('combobox', { name: /Topic/ }), 'sizing');
    await user.type(screen.getByRole('textbox', { name: /Message/ }), 'A private question');
    await user.click(screen.getByRole('button', { name: 'Send Message' }));
    expect(await screen.findByTestId('contact-not-sent')).toHaveTextContent('was not sent');
    const stored = [window.localStorage, window.sessionStorage]
      .flatMap((store) => Object.keys(store).map((key) => store.getItem(key)))
      .join('\n');
    expect(stored).not.toContain('A private question');
  });

  it('privacy and cookie pages list the storage the code actually uses', async () => {
    renderRoute('/cookies');
    await screen.findByRole('heading', { level: 1, name: 'Cookie Preferences' });
    expect(screen.getByText(/does not set cookies/)).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Shopping bag' })).toBeInTheDocument();
    expect(document.cookie).toBe('');
  });

  it('lookbook uses existing photography and links to category edits only', async () => {
    const { container } = renderRoute('/lookbook');
    await screen.findByRole('heading', { level: 1, name: 'Style Edit & Lookbook' });
    const edits = screen.getByRole('list', { name: 'Style edits' });
    const hrefs = within(edits)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(hrefs.every((href) => href.startsWith('/shop/'))).toBe(true);
    expect(container.querySelector('a[href^="/products/"]')).toBeNull();
  });

  it('unknown routes show recovery links', async () => {
    renderRoute('/no-such-page');
    const notFound = await screen.findByTestId('not-found-page');
    const nav = within(notFound).getByRole('navigation', { name: 'Ways forward' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/', '/shop', '/assistance']);
  });
});
