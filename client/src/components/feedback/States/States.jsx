import { CircleAlert, CircleCheck, Info, PackageOpen, TriangleAlert, X } from 'lucide-react';

import Icon from '../../ui/Icon.jsx';
import IconButton from '../../ui/IconButton.jsx';

import styles from './states.module.css';

/** Placeholder block. Decorative: pair with a status message (e.g. aria-busy on the region). */
export function Skeleton({ shape = 'rect', width, height, ratio, className = '', style }) {
  return (
    <span
      className={`${styles.skeleton} ${className}`}
      data-shape={shape}
      aria-hidden="true"
      style={{ inlineSize: width, blockSize: height, aspectRatio: ratio, ...style }}
    />
  );
}

export function EmptyState({
  icon = PackageOpen,
  title,
  children,
  actions,
  headingLevel: H = 'h2',
}) {
  return (
    <div className={styles.state}>
      <span className={styles.stateIcon}>
        <Icon icon={icon} size={24} />
      </span>
      <H className={styles.stateTitle}>{title}</H>
      {children && <p className={styles.stateBody}>{children}</p>}
      {actions && <div className={styles.stateActions}>{actions}</div>}
    </div>
  );
}

/** Recoverable error. role="alert" announces it once when it appears. */
export function ErrorState({
  title = 'Something went wrong',
  children,
  actions,
  headingLevel: H = 'h2',
}) {
  return (
    <div className={styles.state} data-tone="error" role="alert">
      <span className={styles.stateIcon}>
        <Icon icon={CircleAlert} size={24} />
      </span>
      <H className={styles.stateTitle}>{title}</H>
      {children && <p className={styles.stateBody}>{children}</p>}
      {actions && <div className={styles.stateActions}>{actions}</div>}
    </div>
  );
}

export const TONE_ICONS = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleAlert,
};

/**
 * Inline message. Errors/warnings use role="alert" (assertive); info/success use role="status".
 * Meaning is carried by icon + title text, never by colour alone.
 */
export function Alert({ tone = 'info', title, children, onDismiss, live = true }) {
  const role = live ? (tone === 'error' || tone === 'warning' ? 'alert' : 'status') : undefined;
  return (
    <div className={styles.alert} data-tone={tone} role={role}>
      <span className={styles.alertIcon}>
        <Icon icon={TONE_ICONS[tone]} size={18} />
      </span>
      <div>
        {title && <p className={styles.alertTitle}>{title}</p>}
        {children && <p className={styles.alertBody}>{children}</p>}
      </div>
      {onDismiss && (
        <IconButton
          icon={X}
          label="Dismiss message"
          size="sm"
          className={styles.alertClose}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}

export function StatusIndicator({ tone = 'neutral', children }) {
  return (
    <span className={styles.status} data-tone={tone}>
      <span className={styles.statusDot} aria-hidden="true" />
      {children}
    </span>
  );
}
