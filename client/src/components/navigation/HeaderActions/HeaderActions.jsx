import { forwardRef } from 'react';
import { Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import { Link } from 'react-router';

import { utilityNavigation } from '../../../config/navigation.js';
import { AUTH_STATUS, useOptionalAuth } from '../../../state/authStore.js';
import Icon from '../../ui/Icon.jsx';

import styles from './HeaderActions.module.css';

const UTILITY_ICONS = { account: User, wishlist: Heart, bag: ShoppingBag };

/** Search trigger. `showLabel` adds the visible "Search" word (desktop). */
export const SearchTrigger = forwardRef(function SearchTrigger(
  { onClick, showLabel = false, expanded },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={styles.action}
      data-labelled={showLabel}
      onClick={onClick}
      aria-label={showLabel ? undefined : 'Search'}
      aria-haspopup="dialog"
      aria-expanded={expanded}
    >
      <Icon icon={Search} size={18} />
      {showLabel && <span className={styles.label}>Search</span>}
    </button>
  );
});

/** Opens the mobile navigation drawer. */
export const MenuTrigger = forwardRef(function MenuTrigger({ onClick, expanded }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={styles.action}
      onClick={onClick}
      aria-label="Menu"
      aria-haspopup="dialog"
      aria-expanded={expanded}
    >
      <Icon icon={Menu} size={20} />
    </button>
  );
});

/**
 * Account, wishlist and bag controls. `ids` picks which render (mobile moves Account into the
 * drawer). A count renders only when a real count is passed in `counts`. With `onOpenBag`, the bag
 * is a button that opens the shared bag drawer (same look); without it, a link to /bag.
 * The account link's accessible name adds ", signed in" when a customer session exists.
 */
export function UtilityLinks({ ids = ['account', 'wishlist', 'bag'], counts = {}, onOpenBag }) {
  const signedIn = useOptionalAuth()?.status === AUTH_STATUS.SIGNED_IN;
  return (
    <ul className={styles.utilities}>
      {utilityNavigation
        .filter((item) => ids.includes(item.id))
        .map((item) => {
          const count = counts[item.id];
          let label = count ? `${item.label}, ${count} items` : item.label;
          // Phase 19A: only the account control's accessible name reflects the session.
          if (item.id === 'account' && signedIn) label = `${item.label}, signed in`;
          const content = (
            <>
              <Icon icon={UTILITY_ICONS[item.id]} size={18} />
              {count ? (
                <span className={styles.count} aria-hidden="true">
                  {count}
                </span>
              ) : null}
            </>
          );
          return (
            <li key={item.id}>
              {item.id === 'bag' && onOpenBag ? (
                <button
                  type="button"
                  className={styles.action}
                  aria-label={label}
                  aria-haspopup="dialog"
                  onClick={onOpenBag}
                  data-testid="header-bag"
                >
                  {content}
                </button>
              ) : (
                <Link to={item.to} className={styles.action} aria-label={label}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
    </ul>
  );
}
