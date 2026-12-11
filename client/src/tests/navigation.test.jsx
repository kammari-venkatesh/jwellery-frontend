import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import {
  highlight,
  searchCatalogue,
  tokenize,
} from '../components/navigation/SearchOverlay/searchCatalogue.js';
import { DESKTOP_QUERY } from '../components/navigation/SiteHeader/SiteHeader.jsx';
import { brand } from '../config/brand.js';
import { searchSuggestions } from '../config/navigation.js';

import { setMediaQuery, triggerIntersection } from './browserMocks.js';
import { renderRoute } from './renderWithRouter.jsx';

const FINE_POINTER = '(hover: hover) and (pointer: fine)';

function desktopHeader() {
  return within(screen.getByTestId('site-header'));
}

describe('header structure', () => {
  it('renders the brand wordmark from configuration as a home link', () => {
    renderRoute('/');
    const links = screen.getAllByRole('link', { name: `${brand.name}, home` });
    expect(links.length).toBeGreaterThan(0);
    links.forEach((link) => expect(link).toHaveAttribute('href', '/'));
  });

  it('exposes utility links with accessible names and no fake counts', () => {
    renderRoute('/');
    for (const name of ['Account', 'Wishlist']) {
      expect(screen.getAllByRole('link', { name })[0]).toHaveAttribute(
        'href',
        `/${name.toLowerCase()}`,
      );
    }
    // The bag control opens the shared bag drawer (Phase 11).
    expect(screen.getAllByRole('button', { name: 'Bag' })[0]).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(desktopHeader().queryByText(/^\d+$/)).not.toBeInTheDocument();
  });

  it('marks the primary navigation as a labelled landmark with disclosure buttons', () => {
    renderRoute('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'New Arrivals' })).toBeInTheDocument();
    const rings = within(nav).getByRole('button', { name: 'Rings' });
    expect(rings).toHaveAttribute('aria-expanded', 'false');
    expect(within(nav).queryByRole('menu')).not.toBeInTheDocument();
  });

  it('does not render a promotional announcement bar', () => {
    renderRoute('/');
    expect(screen.queryByTestId('announcement-bar')).not.toBeInTheDocument();
  });
});

describe('mega menu (desktop disclosure)', () => {
  it('opens on click, renders editorial content, and only one stays open', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const rings = within(nav).getByRole('button', { name: 'Rings' });

    await user.click(rings);
    expect(rings).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById(rings.getAttribute('aria-controls'));
    expect(within(panel).getByRole('heading', { name: 'Rings' })).toBeInTheDocument();
    expect(within(panel).getByRole('link', { name: 'Solitaire Rings' })).toHaveAttribute(
      'href',
      '/shop/rings/solitaire',
    );
    expect(
      within(panel).getByRole('link', { name: /Signature Collection.*Discover/ }),
    ).toBeInTheDocument();
    expect(panel.querySelector('img')).toHaveAttribute('loading', 'lazy');

    const necklaces = within(nav).getByRole('button', { name: 'Necklaces' });
    await user.click(necklaces);
    expect(necklaces).toHaveAttribute('aria-expanded', 'true');
    expect(rings).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const rings = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('button', {
      name: 'Rings',
    });
    rings.focus();
    await user.keyboard('{Enter}');
    expect(rings).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(rings).toHaveAttribute('aria-expanded', 'false');
    expect(rings).toHaveFocus();
  });

  it('ArrowDown opens the menu and moves focus to its first link', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const rings = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('button', {
      name: 'Rings',
    });
    rings.focus();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('link', { name: 'All Rings' })).toHaveFocus());
  });

  it('closes on an outside click and when a link is followed', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const rings = within(nav).getByRole('button', { name: 'Rings' });

    await user.click(rings);
    fireEvent.pointerDown(document.body);
    expect(rings).toHaveAttribute('aria-expanded', 'false');

    await user.click(rings);
    await user.click(screen.getByRole('link', { name: 'Stackable Rings' }));
    expect(router.state.location.pathname).toBe('/shop/rings/stackable');
    expect(rings).toHaveAttribute('aria-expanded', 'false');
    expect(rings).toHaveAttribute('data-current', 'true');
  });

  it('opens on hover with intent delay for fine pointers and closes after the pointer leaves', async () => {
    setMediaQuery(FINE_POINTER, true);
    const user = userEvent.setup();
    renderRoute('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const rings = within(nav).getByRole('button', { name: 'Rings' });

    await user.hover(rings);
    expect(rings).toHaveAttribute('aria-expanded', 'false'); // not instantly
    await waitFor(() => expect(rings).toHaveAttribute('aria-expanded', 'true'));

    // A click right after a hover-open keeps it open (no flicker).
    await user.click(rings);
    expect(rings).toHaveAttribute('aria-expanded', 'true');

    await user.unhover(nav);
    await waitFor(() => expect(rings).toHaveAttribute('aria-expanded', 'false'));
    setMediaQuery(FINE_POINTER, false);
  });

  it('ignores hover on touch devices (click only)', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const rings = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('button', {
      name: 'Rings',
    });
    await user.hover(rings);
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(rings).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('sticky header', () => {
  it('switches to the compact state once the sentinel scrolls out of view', () => {
    renderRoute('/');
    const header = screen.getByTestId('site-header');
    expect(header).toHaveAttribute('data-compact', 'false');
    triggerIntersection(false);
    expect(header).toHaveAttribute('data-compact', 'true');
    triggerIntersection(true);
    expect(header).toHaveAttribute('data-compact', 'false');
  });
});

describe('search overlay', () => {
  async function openSearch(user) {
    const trigger = desktopHeader().getAllByRole('button', { name: 'Search' })[0];
    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Search' });
    return { trigger, dialog };
  }

  it('opens with the input focused and shows suggestions, categories and sample pieces', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const { dialog } = await openSearch(user);
    const input = within(dialog).getByRole('searchbox', {
      name: 'Search jewellery and collections',
    });
    expect(input).toHaveFocus();
    for (const suggestion of searchSuggestions) {
      expect(within(dialog).getByRole('button', { name: suggestion })).toBeInTheDocument();
    }
    expect(within(dialog).getByRole('heading', { name: 'Popular categories' })).toBeInTheDocument();
    expect(within(dialog).getByText(/not live products or stock/)).toBeInTheDocument();
  });

  it('filters mock data as you type, marks matches and announces the count', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const { dialog } = await openSearch(user);
    await user.type(within(dialog).getByRole('searchbox'), 'pendant');

    const results = within(dialog).getByTestId('search-results');
    expect(
      within(results).getByRole('link', { name: /Celeste Pendant Necklace/ }),
    ).toBeInTheDocument();
    expect(within(results).getByRole('link', { name: /Pendant Necklaces/ })).toBeInTheDocument();
    expect(results.querySelector('mark')).toHaveTextContent('Pendant');
    expect(within(dialog).getByText(/results? for “pendant”/)).toBeInTheDocument();
  });

  it('suggested searches fill the query', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const { dialog } = await openSearch(user);
    await user.click(within(dialog).getByRole('button', { name: 'Gold rings' }));
    expect(within(dialog).getByRole('searchbox')).toHaveValue('Gold rings');
    expect(
      within(dialog).getByRole('link', { name: /Aurelia Solitaire Ring/ }),
    ).toBeInTheDocument();
  });

  it('shows a helpful empty state and a working clear action', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const { dialog } = await openSearch(user);
    const input = within(dialog).getByRole('searchbox');
    await user.type(input, 'xylophone');
    expect(within(dialog).getByTestId('search-empty')).toHaveTextContent(
      'Nothing matches “xylophone”',
    );

    await user.click(within(dialog).getByRole('button', { name: 'Clear' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(within(dialog).getByTestId('search-idle')).toBeInTheDocument();
  });

  it('arrow keys move between the input and results', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const { dialog } = await openSearch(user);
    const input = within(dialog).getByRole('searchbox');
    await user.type(input, 'ring');
    await user.keyboard('{ArrowDown}');
    expect(within(dialog).getByRole('link', { name: /Aurelia Solitaire Ring/ })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(within(dialog).getByRole('link', { name: /Solenne Bezel Signet Ring/ })).toHaveFocus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(input).toHaveFocus();
  });

  it('Escape closes it and focus returns to the trigger', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const { trigger } = await openSearch(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('following a result navigates and closes the overlay', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/');
    const { dialog } = await openSearch(user);
    await user.type(within(dialog).getByRole('searchbox'), 'bracelet');
    await user.click(within(dialog).getByRole('link', { name: /Riviera Tennis Bracelet/ }));
    // The product page is a lazy route: navigation commits once its chunk has loaded.
    await waitFor(() => expect(router.state.location.pathname).toBe('/products/demo-bracelet-01'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    // Phase 10: the result opens the real product detail page (lazy route chunk).
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Riviera Tennis Bracelet' }),
    ).toBeInTheDocument();
  });
});

describe('search logic (local mock data)', () => {
  it('folds case, accents and plurals', () => {
    expect(tokenize('Gold RINGS')).toEqual(['gold', 'ring']);
    expect(searchCatalogue('lumiere').products.map((p) => p.name)).toEqual([
      'Lumière Drop Earrings',
    ]);
  });

  it('requires every word to match', () => {
    const { products } = searchCatalogue('gold rings');
    expect(products.map((p) => p.name)).toEqual([
      'Aurelia Solitaire Ring',
      'Solenne Bezel Signet Ring',
      'Noemi Cathedral Solitaire',
      'Verona Stacking Trio',
      'Lia Contoured Band',
      'Sora Satin Signet Band',
    ]);
    expect(searchCatalogue('platinum ring').total).toBe(0);
  });

  it('returns nothing for an empty query and marks matching words', () => {
    expect(searchCatalogue('   ').total).toBe(0);
    expect(highlight('Signature Collection', 'sig')).toEqual([
      { text: 'Signature', match: true },
      { text: ' ', match: false },
      { text: 'Collection', match: false },
    ]);
  });
});

describe('mobile navigation drawer', () => {
  async function openMenu(user) {
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    return screen.findByRole('dialog', { name: 'Menu' });
  }

  it('opens from the menu button with categories, account access and a close control', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const drawer = await openMenu(user);
    expect(within(drawer).getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: 'Account' })).toHaveAttribute(
      'href',
      '/account',
    );
    expect(within(drawer).getByRole('link', { name: 'Wishlist' })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('expands a category in place; collapsed groups are inert', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    const drawer = await openMenu(user);
    const rings = within(drawer).getByRole('button', { name: 'Rings' });
    const panel = document.getElementById(rings.getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('inert');

    await user.click(rings);
    expect(rings).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('inert');
    expect(within(panel).getByRole('link', { name: 'Everyday Rings' })).toBeInTheDocument();
  });

  it('following a link closes the drawer', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/');
    const drawer = await openMenu(user);
    await user.click(within(drawer).getAllByRole('link', { name: 'Gifting' })[0]);
    expect(router.state.location.pathname).toBe('/gifting');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes when the viewport grows to the desktop layout', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    await openMenu(user);
    setMediaQuery(DESKTOP_QUERY, true);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    setMediaQuery(DESKTOP_QUERY, false);
  });
});
