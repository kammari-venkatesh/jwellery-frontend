import Icon from './Icon.jsx';
import styles from './IconButton.module.css';

/**
 * Icon-only control. `label` is required and becomes the accessible name.
 * Pass `pressed` for toggles (renders aria-pressed). Minimum 44px target on touch devices.
 * variant: ghost · outline · solid · surface (over imagery)
 */
export default function IconButton({
  icon,
  label,
  size = 'md',
  variant = 'ghost',
  pressed,
  iconSize,
  iconProps,
  type = 'button',
  className = '',
  ...rest
}) {
  if (!label && import.meta.env.DEV) {
    console.error('IconButton requires a `label` for its accessible name.');
  }
  return (
    <button
      type={type}
      className={`${styles.iconButton} ${className}`}
      data-size={size}
      data-variant={variant}
      aria-label={label}
      aria-pressed={pressed === undefined ? undefined : pressed}
      {...rest}
    >
      <Icon icon={icon} size={iconSize ?? (size === 'sm' ? 18 : 20)} {...iconProps} />
    </button>
  );
}
