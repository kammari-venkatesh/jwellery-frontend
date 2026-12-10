/**
 * Reference breakpoints in px (PROVISIONAL). CSS custom properties cannot be used inside
 * media queries, so CSS uses the literal values (mobile-first, min-width) and JS uses these.
 */
export const BREAKPOINTS = Object.freeze({
  smallMobile: 320,
  mobile: 480,
  tablet: 768,
  laptop: 1024,
  desktop: 1280,
  largeDesktop: 1440,
  extraLargeDesktop: 1920,
});
