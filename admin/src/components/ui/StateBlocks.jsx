import { ChevronLeft, ChevronRight, AlertCircle, Inbox } from 'lucide-react';

import styles from './StateBlocks.module.css';

export function LoadingState({ label = 'Loading workspace data…' }) {
  return (
    <div className={styles.stateBox} role="status" aria-live="polite">
      <div className={styles.skeletonBar} aria-hidden="true" />
      <p className={styles.stateCopy}>{label}</p>
    </div>
  );
}

export function EmptyState({ title = 'No records match', description, action }) {
  return (
    <div className={styles.stateBox}>
      <Inbox size={20} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
      <h2 className={styles.stateTitle}>{title}</h2>
      {description ? <p className={styles.stateCopy}>{description}</p> : null}
      {action ? <div className={styles.actionWrap}>{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = 'Unable to load records', message, onRetry }) {
  return (
    <div className={styles.stateBox} role="alert">
      <AlertCircle size={20} strokeWidth={1.5} className={styles.errorIcon} aria-hidden="true" />
      <h2 className={styles.stateTitle}>{title}</h2>
      <p className={styles.stateCopy}>{message}</p>
      {onRetry ? (
        <div className={styles.actionWrap}>
          <button type="button" className={styles.pageBtn} onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Pagination({ meta, onPageChange }) {
  if (!meta) return null;
  const { page = 1, pageSize = 8, totalItems = 0, totalPages = 1, hasNextPage = false } = meta;

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <span className={styles.summary}>
        Page <strong className="tabular">{page}</strong> of{' '}
        <strong className="tabular">{totalPages}</strong> ·{' '}
        <span className="tabular">{totalItems}</span> matching (page size{' '}
        <span className="tabular">{pageSize}</span>)
      </span>
      <div className={styles.pageControls}>
        <button
          type="button"
          className={styles.pageBtn}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          className={styles.pageBtn}
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          <span>Next</span>
          <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
