import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { BRAND_COLORS } from '../constants/brand.js';

const tokensCss = readFileSync(
  fileURLToPath(new URL('../styles/tokens.css', import.meta.url)),
  'utf8',
);

function readToken(name) {
  const match = tokensCss.match(new RegExp(`${name}:\\s*([^;]+);`));
  return match?.[1].trim();
}

describe('design tokens', () => {
  it.each(BRAND_COLORS)('$name keeps its approved value $hex', ({ token, hex }) => {
    expect(readToken(token)?.toUpperCase()).toBe(hex);
  });

  it('maps semantic roles to the approved palette', () => {
    expect(readToken('--color-background')).toBe('var(--color-ivory)');
    expect(readToken('--color-background-secondary')).toBe('var(--color-sand)');
    expect(readToken('--color-surface')).toBe('var(--color-white)');
    expect(readToken('--color-text-primary')).toBe('var(--color-charcoal)');
    expect(readToken('--color-accent')).toBe('var(--color-champagne)');
  });

  it('uses Marcellus and Inter as the font families', () => {
    expect(readToken('--font-display')).toMatch(/^'Marcellus'/);
    expect(readToken('--font-body')).toMatch(/^'Inter'/);
  });

  it('keeps the approved semantic status colours and secondary text', () => {
    expect(readToken('--color-success')).toBe('#2f6b3f');
    expect(readToken('--color-error')).toBe('#9b2c2c');
    expect(readToken('--color-warning')).toBe('#7a5200');
    expect(readToken('--color-info')).toBe('#2c5577');
    expect(readToken('--color-text-secondary')).toBe('rgb(48 42 36 / 78%)');
  });

  it('keeps the approved functional tokens (Phase 01 closure)', () => {
    expect(readToken('--color-text-inverse')).toBe('var(--color-ivory)');
    expect(readToken('--color-champagne-text')).toBe('#74603d');
    expect(readToken('--color-border-control')).toBe('rgb(48 42 36 / 55%)');
    expect(readToken('--color-border-subtle')).toBe('rgb(48 42 36 / 14%)');
    expect(readToken('--color-border-strong')).toBe('var(--color-charcoal)');
    expect(readToken('--color-focus-ring')).toBe('var(--color-charcoal)');
  });
});
