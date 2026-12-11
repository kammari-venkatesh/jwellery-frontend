import { describeCommerceError } from '../../services/commerce/messages.js';
import Button from '../ui/Button.jsx';

import styles from './bag.module.css';

/**
 * Account bag state that must never look like an empty bag: loading, an unavailable account
 * bag (outage) and the outcome of merging this device's guest bag. Renders nothing for guests.
 */
export function AccountBagStatus({ account }) {
  if (!account) return null;
  if (account.status === 'loading') {
    return (
      <p className={styles.accountState} role="status" data-testid="account-bag-loading">
        Loading your bag…
      </p>
    );
  }
  if (account.status === 'error') {
    return (
      <div className={styles.accountState} role="alert" data-testid="account-bag-error">
        <p className={styles.accountStateTitle}>We could not load your bag</p>
        <p>
          {describeCommerceError(account.error, 'load your bag')} Your bag has not been emptied.
        </p>
        <Button variant="secondary" onClick={account.retry}>
          Try again
        </Button>
      </div>
    );
  }
  return null;
}

export function MergeNotice({ merge }) {
  if (!merge) return null;
  if (merge.status === 'merging') {
    return (
      <p className={styles.summaryNote} role="status" data-testid="merge-progress">
        Adding the pieces from this device to your account bag…
      </p>
    );
  }
  if (merge.status === 'interrupted' || merge.status === 'failed') {
    return (
      <div className={styles.summaryWarning} role="note" data-testid="merge-interrupted">
        <p>
          The pieces you added before signing in could not be added to your account bag yet. They
          are still saved on this device.
        </p>
        {merge.status === 'interrupted' && (
          <button type="button" className={styles.textAction} onClick={merge.retry}>
            Try again
          </button>
        )}
      </div>
    );
  }
  if (merge.status === 'done' && merge.notice) {
    return (
      <div className={styles.summaryNote} role="status" data-testid="merge-notice">
        <p>{merge.notice}</p>
        <button type="button" className={styles.textAction} onClick={merge.dismiss}>
          Dismiss
        </button>
      </div>
    );
  }
  return null;
}
