import { ArrowLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router';

import Icon from '../../components/ui/Icon.jsx';
import { ROBOTS_PRIVATE } from '../../config/site.js';
import PageMeta from '../../components/seo/PageMeta.jsx';
import { findDestination, findUtility } from '../../config/navigation.js';

import styles from './PreviewPage.module.css';

/**
 * Honest temporary destination for navigation links whose pages belong to later phases
 * (account, wishlist, bag, content pages; products have their own page since Phase 10).
 * It says plainly that the page is not available yet: no fake data, no simulated sign-in or
 * basket.
 */
const PREVIEW_ROUTE_LABELS = {
  '/occasions/wedding': 'Wedding Jewellery',
  '/occasions/everyday': 'Everyday Jewellery',
  '/occasions/celebrations': 'Celebrations Jewellery',
  '/gifting/for-her': 'Gifts for Her',
  '/gifting/anniversary': 'Anniversary Gifts',
  '/gifting/birthday': 'Birthday Gifts',
  '/story': 'Our Brand Story',
  '/care': 'Quality, Materials & Care',
  '/shipping-info': 'Delivery & Packaging',
  '/payment-info': 'Shopping & Payments',
  '/assistance': 'Personal Assistance',
  '/lookbook': 'Style Edit & Lookbook',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Use',
  '/cookies': 'Cookie Preferences',
  '/accessibility': 'Accessibility Statement',
};

export default function PreviewPage() {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const utility = findUtility(normalizedPath);
  const destination = findDestination(normalizedPath);
  const label = destination?.label ?? PREVIEW_ROUTE_LABELS[normalizedPath] ?? 'This page';
  const message =
    utility?.preview ?? 'This page is being prepared and will open in a later release.';

  return (
    <section className={styles.root} aria-labelledby="preview-title" data-testid="preview-page">
      <PageMeta title={label} robots={ROBOTS_PRIVATE} />
      <p className={styles.eyebrow}>Coming soon</p>
      <h1 id="preview-title" className={styles.title}>
        {label}
      </h1>
      <p className={styles.message}>{message}</p>
      <Link to="/" className={styles.back}>
        <Icon icon={ArrowLeft} size={16} />
        Return to home
      </Link>
    </section>
  );
}
