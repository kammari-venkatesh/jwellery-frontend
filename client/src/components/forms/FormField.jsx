import { cloneElement, isValidElement, useId } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';

import Icon from '../ui/Icon.jsx';

import styles from './forms.module.css';

export function HelperText({ id, children }) {
  return (
    <p id={id} className={styles.helper}>
      {children}
    </p>
  );
}

/**
 * Validation message. Error and success messages pair colour with an icon and text, so
 * meaning never depends on colour. Errors are announced when they appear (role="alert").
 */
export function ValidationMessage({ id, tone = 'error', children }) {
  if (!children) return null;
  return (
    <p
      id={id}
      className={styles.message}
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <Icon icon={tone === 'error' ? CircleAlert : CircleCheck} size={14} />
      <span>{children}</span>
    </p>
  );
}

/**
 * Field wrapper: label, helper text and validation message wired to one control by ids
 * (aria-describedby, aria-invalid, aria-required). The child control receives the props.
 */
export default function FormField({
  label,
  helper,
  error,
  success,
  required = false,
  optional = false,
  id: idProp,
  className = '',
  children,
}) {
  const autoId = useId();
  const id = idProp ?? `field-${autoId}`;
  const helperId = helper ? `${id}-helper` : undefined;
  const messageId = error || success ? `${id}-message` : undefined;
  const describedBy = [helperId, messageId].filter(Boolean).join(' ') || undefined;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required: required || undefined,
        state: success && !error ? 'success' : undefined,
      })
    : children;

  return (
    <div className={`${styles.field} ${className}`}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
        {optional && <span className={styles.optional}>(optional)</span>}
      </label>
      {control}
      {helper && <HelperText id={helperId}>{helper}</HelperText>}
      {error ? (
        <ValidationMessage id={messageId}>{error}</ValidationMessage>
      ) : (
        success && (
          <ValidationMessage id={messageId} tone="success">
            {success}
          </ValidationMessage>
        )
      )}
    </div>
  );
}
