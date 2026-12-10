import styles from './layout.module.css';

const space = (key) => (key === undefined ? undefined : `var(--space-${key})`);
const cx = (...names) => names.filter(Boolean).join(' ');

/** Centred, gutter-padded content width. size: narrow (720) · default (1280) · wide (1440) · full */
export function Container({ as: Tag = 'div', size = 'default', className, ...rest }) {
  return <Tag className={cx(styles.container, className)} data-size={size} {...rest} />;
}

/** Vertical rhythm block. spacing: default (48→120px) · compact (40→80px) · none */
export function Section({
  as: Tag = 'section',
  spacing = 'default',
  tone = 'default',
  className,
  ...rest
}) {
  return (
    <Tag
      className={cx(styles.section, className)}
      data-spacing={spacing}
      data-tone={tone}
      {...rest}
    />
  );
}

/** Vertical flow with token gap (gap={6} → --space-6). */
export function Stack({ as: Tag = 'div', gap = 4, align, className, style, ...rest }) {
  return (
    <Tag
      className={cx(styles.stack, className)}
      data-align={align}
      style={{ '--gap': space(gap), ...style }}
      {...rest}
    />
  );
}

/** Horizontal flow that wraps by default. */
export function Inline({
  as: Tag = 'div',
  gap = 3,
  align,
  justify,
  wrap = true,
  className,
  style,
  ...rest
}) {
  return (
    <Tag
      className={cx(styles.inline, className)}
      data-wrap={wrap}
      style={{ '--gap': space(gap), '--align': align, '--justify': justify, ...style }}
      {...rest}
    />
  );
}

/**
 * Responsive grid. Either fixed columns per breakpoint (columns={{ base: 2, md: 3, lg: 4 }})
 * or intrinsic auto-fill with minItemWidth="16rem".
 */
export function Grid({
  as: Tag = 'div',
  columns = { base: 1 },
  minItemWidth,
  rowGap,
  className,
  style,
  ...rest
}) {
  return (
    <Tag
      className={cx(styles.grid, className)}
      data-auto={Boolean(minItemWidth)}
      style={{
        '--cols-base': columns.base,
        '--cols-md': columns.md,
        '--cols-lg': columns.lg,
        '--min-item': minItemWidth,
        '--row-gap': space(rowGap),
        ...style,
      }}
      {...rest}
    />
  );
}

/**
 * Asymmetric two-part composition on a 12-column grid (from 1024px; stacked below).
 * layout: split (6/6) · feature-start (7 + 4) · feature-end (4 + 7) · offset (5 + 6, lowered)
 */
export function EditorialGrid({
  as: Tag = 'div',
  layout = 'feature-start',
  align,
  className,
  style,
  ...rest
}) {
  return (
    <Tag
      className={cx(styles.editorial, className)}
      data-layout={layout}
      style={{ '--align': align, ...style }}
      {...rest}
    />
  );
}

/** Hairline separator. variant: subtle · strong · accent (decorative champagne, aria-hidden). */
export function Divider({ orientation = 'horizontal', variant = 'subtle', className }) {
  const decorative = variant === 'accent' || orientation === 'vertical';
  return (
    <hr
      className={cx(styles.divider, className)}
      data-orientation={orientation}
      data-variant={variant}
      aria-hidden={decorative || undefined}
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
    />
  );
}

/** Fixed-proportion frame; media children fill and cover. Prevents layout shift. */
export function AspectRatio({ ratio = '4 / 5', as: Tag = 'div', className, style, ...rest }) {
  return (
    <Tag
      className={cx(styles.aspect, className)}
      style={{ '--ratio': ratio, ...style }}
      {...rest}
    />
  );
}
