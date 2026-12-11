import { Info } from 'lucide-react';

import Icon from '../ui/Icon.jsx';

import styles from './checkout.module.css';

/** Honest "not connected yet" notice used across checkout and account screens. */
export default function NotConnectedNotice({ title, children, live = false, testId }) {
  return (
    <div className={styles.notice} role={live ? 'status' : undefined} data-testid={testId}>
      <Icon icon={Info} size={18} />
      <div>
        {title && <p className={styles.noticeTitle}>{title}</p>}
        <div className={styles.noticeBody}>{children}</div>
      </div>
    </div>
  );
}
