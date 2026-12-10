import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router';

import { useReducedMotion } from '../../motion/motionContext.js';
import { usePresence } from '../../motion/usePresence.js';
import MegaMenu from '../MegaMenu/MegaMenu.jsx';

import styles from './DesktopNavigation.module.css';

const OPEN_DELAY = 140; // hover intent: brushing across the row does not open menus
const CLOSE_DELAY = 240; // time to travel from a trigger into its panel
const HOVER_CLICK_GRACE = 600; // a click right after a hover-open keeps the menu open

function canHover() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(hover: hover) and (pointer: fine)').matches === true
  );
}

/** Dims the page beneath an open mega menu. Decorative; a click closes the menu. */
function MenuScrim({ open, onClick }) {
  const reducedMotion = useReducedMotion();
  const { mounted, visible, nodeRef } = usePresence(open, { reducedMotion });
  if (!mounted) return null;
  return createPortal(
    <div
      ref={nodeRef}
      className={styles.scrim}
      data-visible={visible}
      aria-hidden="true"
      onClick={onClick}
      data-testid="mega-menu-scrim"
    />,
    document.body,
  );
}

/**
 * Primary category row with editorial mega menus, following the disclosure navigation
 * pattern: each category with a menu is a button (aria-expanded/aria-controls) followed in
 * DOM order by its panel, so Tab moves from a trigger into its open panel. No menu roles.
 *
 * Opens on hover (fine pointers, with intent delays), click, Enter/Space or ArrowDown.
 * Closes on Escape (focus returns to the trigger), outside click, focus leaving the row,
 * pointer leaving the row and panel, or following a link. Only one menu is open at a time.
 */
export default function DesktopNavigation({ items }) {
  const baseId = useId();
  const location = useLocation();
  const [openId, setOpenId] = useState(null);
  const navRef = useRef(null);
  const triggers = useRef(new Map());
  const timers = useRef({ open: 0, close: 0 });
  const hoverOpenedAt = useRef(-Infinity);
  const openIdRef = useRef(openId);

  useEffect(() => {
    openIdRef.current = openId;
  });

  const clearTimers = useCallback(() => {
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
  }, []);

  const close = useCallback(() => {
    clearTimers();
    setOpenId(null);
  }, [clearTimers]);

  const scheduleOpen = (id, event) => {
    if (!canHover()) return;
    clearTimers();
    const openNow = (delay) => {
      // Approximate open time on the event clock, so a following click can be compared.
      hoverOpenedAt.current = event.timeStamp + delay;
      setOpenId(id);
    };
    // Moving between categories while a menu is open switches immediately.
    if (openIdRef.current) openNow(0);
    else timers.current.open = setTimeout(() => openNow(OPEN_DELAY), OPEN_DELAY);
  };

  const scheduleClose = (delay = CLOSE_DELAY) => {
    if (!canHover()) return;
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
    if (openIdRef.current) timers.current.close = setTimeout(() => setOpenId(null), delay);
  };

  const toggle = (id, event) => {
    clearTimers();
    if (openIdRef.current === id) {
      if (event.timeStamp - hoverOpenedAt.current < HOVER_CLICK_GRACE) return;
      setOpenId(null);
    } else {
      hoverOpenedAt.current = -Infinity;
      setOpenId(id);
    }
  };

  // Escape, outside pointer and focus leaving the navigation close the open menu.
  useEffect(() => {
    if (!openId) return undefined;
    const nav = navRef.current;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      const hadFocus = nav?.contains(document.activeElement);
      close();
      if (hadFocus) triggers.current.get(openId)?.focus();
    };
    const onPointerDown = (event) => {
      if (nav && !nav.contains(event.target)) close();
    };
    const onFocusOut = (event) => {
      if (event.relatedTarget && !nav.contains(event.relatedTarget)) close();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    nav?.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      nav?.removeEventListener('focusout', onFocusOut);
    };
  }, [openId, close]);

  useEffect(() => clearTimers, [clearTimers]);

  const onTriggerKeyDown = (event, id) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setOpenId(id);
    requestAnimationFrame(() => {
      document.getElementById(`${baseId}-${id}`)?.querySelector('a')?.focus();
    });
  };

  // The scrim is a sibling of <nav> in the React tree: React routes pointer enter/leave
  // through portals, so as a child it would count as "inside" the navigation.
  return (
    <>
      <nav
        ref={navRef}
        className={styles.nav}
        aria-label="Main"
        onPointerEnter={() => clearTimeout(timers.current.close)}
        onPointerLeave={() => scheduleClose()}
      >
        <ul className={styles.list}>
          {items.map((item) => {
            const panelId = `${baseId}-${item.id}`;
            const open = openId === item.id;
            const current =
              location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            return (
              <li key={item.id} className={styles.item}>
                {item.menu ? (
                  <>
                    <button
                      ref={(node) => {
                        if (node) triggers.current.set(item.id, node);
                        else triggers.current.delete(item.id);
                      }}
                      type="button"
                      className={styles.trigger}
                      data-current={current}
                      aria-expanded={open}
                      aria-controls={open ? panelId : undefined}
                      onClick={(event) => toggle(item.id, event)}
                      onPointerEnter={(event) => scheduleOpen(item.id, event)}
                      onKeyDown={(event) => onTriggerKeyDown(event, item.id)}
                    >
                      {item.label}
                    </button>
                    <MegaMenu id={panelId} item={item} open={open} onNavigate={close} />
                  </>
                ) : (
                  <NavLink
                    to={item.to}
                    className={styles.trigger}
                    onPointerEnter={() => scheduleClose(120)}
                    onClick={close}
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <MenuScrim open={Boolean(openId)} onClick={close} />
    </>
  );
}
