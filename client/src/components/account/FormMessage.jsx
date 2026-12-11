import { CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { forwardRef } from 'react';

import styles from '../checkout/checkout.module.css';
import Icon from '../ui/Icon.jsx';

const ICONS = { info: Info, success: CircleCheck, error: TriangleAlert };

/**
 * Form-level result message for account screens, built on the existing checkout notice and error
 * summary styles (no new visual language). Errors use `role="alert"`; success and information
 * use `role="status"`. Focusable (`tabIndex=-1`) so a page can move focus to the outcome.
 */
const FormMessage = forwardRef(function FormMessage(
  { tone = 'info', title, children, testId },
  ref,
) {
  const isError = tone === 'error';
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={isError ? 'alert' : 'status'}
      className={isError ? styles.errorSummary : styles.notice}
      data-testid={testId}
      data-tone={tone}
    >
      {!isError && <Icon icon={ICONS[tone] ?? Info} size={18} />}
      <div>
        {title && (
          <p className={isError ? styles.errorSummaryTitle : styles.noticeTitle}>{title}</p>
        )}
        <div className={styles.noticeBody}>{children}</div>
      </div>
    </div>
  );
});

export default FormMessage;
