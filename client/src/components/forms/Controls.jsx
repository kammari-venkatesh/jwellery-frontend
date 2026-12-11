import { useState } from 'react';
import { Check, ChevronDown, Eye, EyeOff, Search, X } from 'lucide-react';

import Icon from '../ui/Icon.jsx';
import IconButton from '../ui/IconButton.jsx';

import styles from './forms.module.css';

/** Text, email, tel, number… input. `state="success"` adds the success border. */
export function TextInput({
  type = 'text',
  state,
  startIcon,
  endAdornment,
  className = '',
  ...rest
}) {
  return (
    <div className={styles.control} data-state={state}>
      {startIcon && (
        <span className={styles.adornStart}>
          <Icon icon={startIcon} size={18} />
        </span>
      )}
      <input
        type={type}
        className={`${styles.input} ${className}`}
        data-has-start={Boolean(startIcon)}
        data-has-end={Boolean(endAdornment)}
        {...rest}
      />
      {endAdornment && <span className={styles.adornEnd}>{endAdornment}</span>}
    </div>
  );
}

/** Password input with a show/hide toggle. The value is never trimmed, stored or logged. */
export function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <TextInput
      {...props}
      type={visible ? 'text' : 'password'}
      autoComplete={props.autoComplete ?? 'current-password'}
      endAdornment={
        <IconButton
          icon={visible ? EyeOff : Eye}
          label={visible ? 'Hide password' : 'Show password'}
          pressed={visible}
          size="sm"
          onClick={() => setVisible((value) => !value)}
          disabled={props.disabled}
        />
      }
    />
  );
}

export function Textarea({ state: _state, className = '', ...rest }) {
  return <textarea className={`${styles.textarea} ${className}`} {...rest} />;
}

/** Native <select> (best mobile and assistive-technology support) with a custom chevron. */
export function Select({ options = [], placeholder, state: _state, className = '', ...rest }) {
  return (
    <div className={styles.control}>
      <select className={`${styles.select} ${className}`} {...rest}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <span className={styles.selectIcon}>
        <Icon icon={ChevronDown} size={18} />
      </span>
    </div>
  );
}

/** Search field with leading icon and a clear button once it has a value. */
export function SearchInput({ value, onChange, onClear, label = 'Search', ...rest }) {
  return (
    <TextInput
      type="search"
      role="searchbox"
      startIcon={Search}
      value={value}
      onChange={onChange}
      aria-label={rest.id ? undefined : label}
      enterKeyHint="search"
      {...rest}
      endAdornment={
        value ? <IconButton icon={X} label="Clear search" size="sm" onClick={onClear} /> : undefined
      }
    />
  );
}

export function Checkbox({ label, hint, disabled, className = '', ...rest }) {
  return (
    <label className={`${styles.choice} ${className}`} data-disabled={disabled || undefined}>
      <input type="checkbox" className={styles.choiceInput} disabled={disabled} {...rest} />
      <span className={styles.box} aria-hidden="true">
        <Icon icon={Check} size={14} strokeWidth={2} absoluteStrokeWidth />
      </span>
      <span className={styles.choiceText}>
        <span>{label}</span>
        {hint && <span className={styles.choiceHint}>{hint}</span>}
      </span>
    </label>
  );
}

/** Radio group in a fieldset/legend; arrow-key navigation comes from native radios. */
export function RadioGroup({
  legend,
  name,
  options,
  value,
  onChange,
  orientation = 'vertical',
  error,
  disabled,
}) {
  return (
    <fieldset
      className={styles.fieldset}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
    >
      <legend className={`${styles.label} ${styles.legend}`}>{legend}</legend>
      <div className={styles.radioList} data-orientation={orientation}>
        {options.map((option) => (
          <label
            key={option.value}
            className={styles.choice}
            data-disabled={disabled || option.disabled || undefined}
          >
            <input
              type="radio"
              className={styles.choiceInput}
              name={name}
              value={option.value}
              checked={value === option.value}
              disabled={option.disabled}
              aria-invalid={error ? true : undefined}
              onChange={() => onChange?.(option.value)}
            />
            <span className={styles.box} data-shape="radio" aria-hidden="true">
              <span className={styles.dot} />
            </span>
            <span className={styles.choiceText}>
              <span>{option.label}</span>
              {option.hint && <span className={styles.choiceHint}>{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
