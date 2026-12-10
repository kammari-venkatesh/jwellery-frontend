/** Stroke weight shared by every icon so the set reads as one family. */
export const ICON_STROKE = 1.25;

/**
 * Consistent Lucide icon rendering. Decorative by default (aria-hidden); pass `label` only
 * when the icon itself carries meaning and has no adjacent text.
 */
export default function Icon({ icon: IconGlyph, size = 20, label, className, ...rest }) {
  return (
    <IconGlyph
      size={size}
      strokeWidth={ICON_STROKE}
      absoluteStrokeWidth
      className={className}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
      {...rest}
    />
  );
}
