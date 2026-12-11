import { useEffect, useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';

import ToastProvider from '../../components/feedback/Toast/ToastProvider.jsx';
import PageMeta from '../../components/seo/PageMeta.jsx';
import { ROBOTS_PRIVATE } from '../../config/site.js';
import { Container } from '../../components/layout';
import { MotionProvider, useMotionPreference } from '../../components/motion';
import { Button, Icon } from '../../components/ui';

import styles from './ds.module.css';
import { Buttons, Forms, IconButtons } from './sections/ControlSections.jsx';
import {
  CategoryCards,
  CollectionCards,
  PriceTypography,
  ProductCards,
  QuantitySelectors,
  VariantSelectors,
} from './sections/CommerceSections.jsx';
import {
  BordersSurfaces,
  BrandFoundation,
  ColourPalette,
  ResponsiveGrids,
  SemanticColours,
  Spacing,
  Typography,
} from './sections/Foundations.jsx';
import {
  AccessibilityMotion,
  ImageReveal,
  MotionTokens,
  Parallax,
  Stagger,
  TextReveal,
  Video,
} from './sections/MotionSections.jsx';
import {
  EmptyStates,
  FeedbackStates,
  LoadingStates,
  Overlays,
} from './sections/OverlaySections.jsx';

const GROUPS = [
  {
    title: 'Foundations',
    items: [
      ['brand', 'Brand foundation', BrandFoundation],
      ['colour', 'Colour palette', ColourPalette],
      ['semantic', 'Semantic colours', SemanticColours],
      ['typography', 'Typography', Typography],
      ['spacing', 'Spacing', Spacing],
      ['grids', 'Responsive grids', ResponsiveGrids],
      ['surfaces', 'Borders and surfaces', BordersSurfaces],
    ],
  },
  {
    title: 'Controls',
    items: [
      ['buttons', 'Buttons', Buttons],
      ['icon-buttons', 'Icon buttons', IconButtons],
      ['forms', 'Forms', Forms],
    ],
  },
  {
    title: 'Commerce',
    items: [
      ['product-cards', 'Product cards', ProductCards],
      ['category-cards', 'Category cards', CategoryCards],
      ['collection-cards', 'Collection cards', CollectionCards],
      ['price', 'Price typography', PriceTypography],
      ['variants', 'Variant selectors', VariantSelectors],
      ['quantity', 'Quantity selectors', QuantitySelectors],
    ],
  },
  {
    title: 'Overlays and feedback',
    items: [
      ['overlays', 'Overlays', Overlays],
      ['loading', 'Loading states', LoadingStates],
      ['empty', 'Empty and error states', EmptyStates],
      ['feedback', 'Feedback states', FeedbackStates],
    ],
  },
  {
    title: 'Motion and media',
    items: [
      ['motion-tokens', 'Motion tokens', MotionTokens],
      ['text-reveal', 'Text reveal', TextReveal],
      ['image-reveal', 'Image reveal', ImageReveal],
      ['stagger', 'Stagger and presence', Stagger],
      ['parallax', 'Parallax', Parallax],
      ['video', 'Video', Video],
      ['accessibility', 'Accessibility', AccessibilityMotion],
    ],
  },
];

const ALL = GROUPS.flatMap((group) => group.items);
const NUMBER = Object.fromEntries(ALL.map(([id], i) => [id, i + 1]));

function useActiveSection() {
  const [active, setActive] = useState(ALL[0][0]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-15% 0px -70% 0px' },
    );
    document.querySelectorAll('[data-ds-section]').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return active;
}

function NavList({ active }) {
  return GROUPS.map((group) => (
    <div key={group.title} className={styles.navGroup}>
      <p className={`text-eyebrow ${styles.navHeading}`}>{group.title}</p>
      <ul className={styles.navList}>
        {group.items.map(([id, label]) => (
          <li key={id}>
            <a
              className={styles.navLink}
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
            >
              <span className={styles.navNumber}>{String(NUMBER[id]).padStart(2, '0')}</span>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ));
}

function Toolbar({ onReplayAll }) {
  const motion = useMotionPreference();
  return (
    <div className={styles.toolbar} data-ds-toolbar>
      <Container size="wide" className={styles.toolbarInner}>
        <span className="text-small">
          <strong style={{ fontWeight: 'var(--font-weight-medium)' }}>Design system</strong>
          <span className="text-secondary"> · Phase 01 · internal</span>
        </span>
        <div className={styles.toolbarGroup}>
          <span className="text-caption text-secondary" id="motion-label">
            Motion
          </span>
          <div className={styles.segmented} role="group" aria-labelledby="motion-label">
            <button
              type="button"
              aria-pressed={motion.override === 'system'}
              onClick={() => motion.setOverride('system')}
            >
              {motion.systemReduced ? 'System (reduced)' : 'Full'}
            </button>
            <button
              type="button"
              aria-pressed={motion.override === 'reduced'}
              onClick={() => motion.setOverride('reduced')}
            >
              Reduced
            </button>
          </div>
          <Button variant="secondary" size="sm" iconStart={RotateCcw} onClick={onReplayAll}>
            Replay all
          </Button>
        </div>
      </Container>
    </div>
  );
}

function DesignSystemContent() {
  const [generation, setGeneration] = useState(0);
  const active = useActiveSection();

  useEffect(() => {
    const previous = document.title;
    document.title = 'Design system · internal';
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className={styles.page} data-testid="design-system">
      <header className={styles.masthead}>
        <Container size="wide" className={styles.mastheadInner}>
          <p className="text-eyebrow" style={{ margin: 0 }}>
            Internal reference · not linked from the storefront
          </p>
          <h1 className="text-display" style={{ margin: 0 }}>
            Design system
          </h1>
          <p className={styles.notice}>
            Tokens, components and motion for the storefront. Product data and imagery here are
            local mock examples. This route exists only in development builds, or when
            VITE_ENABLE_DESIGN_SYSTEM=true for a protected review build.
          </p>
        </Container>
      </header>
      <Toolbar onReplayAll={() => setGeneration((g) => g + 1)} />
      <Container size="wide" className={styles.layout}>
        <nav className={styles.nav} aria-label="Design system sections">
          <div className="ds-nav-desktop">
            <NavList active={active} />
          </div>
          <details className={`${styles.navDetails} ds-nav-mobile`}>
            <summary>
              Sections index <Icon icon={ChevronDown} size={18} />
            </summary>
            <NavList active={active} />
          </details>
        </nav>
        <div className={styles.sections} key={generation}>
          {ALL.map(([id, , Section]) => (
            <Section key={id} />
          ))}
        </div>
      </Container>
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <MotionProvider>
      <PageMeta title="Design system" robots={ROBOTS_PRIVATE} />
      <ToastProvider>
        <DesignSystemContent />
      </ToastProvider>
    </MotionProvider>
  );
}
