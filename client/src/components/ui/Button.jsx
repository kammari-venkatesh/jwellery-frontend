import { Link } from 'react-router';

import InlineLoader from '../feedback/InlineLoader';

import styles from './Button.module.css';
import Icon from './Icon.jsx';

/**
 * Button. Renders <button type="button"> by default (never submits a form by accident;
 * pass type="submit" explicitly) or <a> when `href` is given.
 *
 * `to` renders a client-side router <Link> (in-app destinations); `href` a plain <a>.
 *
 * variant: primary · secondary · ghost · text · destructive (functional only)
 * size: sm · md · lg
 * Loading keeps the label in the accessibility tree and the dimensions unchanged.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  href,
  to,
  loading = false,
  loadingLabel = 'Loading',
  disabled = false,
  iconStart,
  iconEnd,
  fullWidth = false,
  className = '',
  onClick,
  children,
  ...rest
}) {
  const inactive = disabled || loading;
  const shared = {
    className: `${styles.button} ${className}`,
    'data-variant': variant,
    'data-size': size,
    'data-full-width': fullWidth,
    'aria-busy': loading || undefined,
  };
  const content = (
    <>
      <span className={styles.content}>
        {iconStart && <Icon icon={iconStart} size={16} />}
        {children}
        {iconEnd && <Icon icon={iconEnd} size={16} />}
      </span>
      {loading && (
        <span className={styles.loader}>
          <InlineLoader label={loadingLabel} />
        </span>
      )}
    </>
  );

  const handleClick = (event) => {
    if (inactive) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  if (to && !inactive) {
    return (
      <Link {...shared} to={to} onClick={handleClick} {...rest}>
        {content}
      </Link>
    );
  }

  if (href || to) {
    return (
      <a
        {...shared}
        href={inactive ? undefined : href}
        aria-disabled={inactive || undefined}
        onClick={handleClick}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      {...shared}
      // A loading button stays focusable (aria-disabled) so focus is not lost mid-action.
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {content}
    </button>
  );
}
