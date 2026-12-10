/**
 * Homepage Phase 08 configuration — Private Invitations / Newsletter ("Letters from the Maison.").
 *
 * Keeps all marketing promises honest: strictly preview-only validation without fabricated welcome
 * discounts or active email dispatch claims until backend integration (Phase 14–19).
 */
export const homepageNewsletterConfig = Object.freeze({
  id: 'newsletter',
  eyebrow: 'Private Invitations',
  heading: 'Letters from the House.',
  supporting: 'Occasional notes on new pieces, seasonal edits and upcoming previews.',
  emailLabel: 'Email address',
  emailPlaceholder: 'you@example.com',
  submitLabel: 'Subscribe',
  helperNote: 'Preview only — emails are validated locally and not yet transmitted or stored.',
  privacyPrefix: 'See our',
  privacyLinkLabel: 'Privacy Policy',
  privacyTo: '/privacy',
  messages: Object.freeze({
    emptyError: 'Please enter your email address.',
    invalidError: 'Please enter a valid email address (for example, name@example.com).',
    previewSuccess:
      'Preview only — newsletter subscriptions are not connected yet, and your email address was not stored or transmitted.',
  }),
});
