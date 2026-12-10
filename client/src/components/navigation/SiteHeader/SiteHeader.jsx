import { useState } from 'react';

import { primaryNavigation } from '../../../config/navigation.js';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import BrandWordmark from '../BrandWordmark/BrandWordmark.jsx';
import DesktopNavigation from '../DesktopNavigation/DesktopNavigation.jsx';
import { MenuTrigger, SearchTrigger, UtilityLinks } from '../HeaderActions/HeaderActions.jsx';
import MobileNavigation from '../MobileNavigation/MobileNavigation.jsx';
import SearchOverlay from '../SearchOverlay/SearchOverlay.jsx';

import styles from './SiteHeader.module.css';

export const DESKTOP_QUERY = '(min-width: 1024px)';

/**
 * Sticky storefront header (Classic Luxury: solid ivory, centred wordmark).
 *
 * Desktop (≥1024px): brand row (search · wordmark · account/wishlist/bag) + category row (~112px).
 * Mobile/tablet: one compact row (menu, search · wordmark · wishlist, bag; 60–68px).
 * Both rows are in the DOM; CSS shows one, and `display: none` keeps the other out of the
 * accessibility tree and tab order.
 *
 * Genuine compaction (`compact`): an outer `.headerSlot` reserves the initial flow height while
 * the fixed `<header>` smoothly reduces its own height from 112px to 88px and scales the wordmark
 * with zero content shift and zero scroll-threshold flicker.
 */
export default function SiteHeader({ compact = false }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  // The drawer belongs to the mobile layout: close it if the viewport grows past it.
  const [wasDesktop, setWasDesktop] = useState(isDesktop);
  if (wasDesktop !== isDesktop) {
    setWasDesktop(isDesktop);
    if (isDesktop && menuOpen) setMenuOpen(false);
  }

  return (
    <div className={styles.headerSlot}>
      <header className={styles.header} data-compact={compact} data-testid="site-header">
        <div className={styles.desktop}>
          <div className={styles.brandRow}>
            <div className={styles.start}>
              <SearchTrigger showLabel expanded={searchOpen} onClick={() => setSearchOpen(true)} />
            </div>
            <div className={styles.centre}>
              <BrandWordmark size="lg" className={styles.wordmark} />
            </div>
            <div className={styles.end}>
              <UtilityLinks />
            </div>
          </div>
          <DesktopNavigation items={primaryNavigation} />
        </div>

        <div className={styles.mobile}>
          <div className={styles.start}>
            <MenuTrigger expanded={menuOpen} onClick={() => setMenuOpen(true)} />
            <SearchTrigger expanded={searchOpen} onClick={() => setSearchOpen(true)} />
          </div>
          <div className={styles.centre}>
            <BrandWordmark size="md" />
          </div>
          <div className={styles.end}>
            <UtilityLinks ids={['wishlist', 'bag']} />
          </div>
        </div>

        <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
        <MobileNavigation
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={primaryNavigation}
        />
      </header>
    </div>
  );
}
