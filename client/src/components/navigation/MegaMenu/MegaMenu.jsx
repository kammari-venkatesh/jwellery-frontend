import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { useReducedMotion } from '../../motion/motionContext.js';
import { usePresence } from '../../motion/usePresence.js';
import Icon from '../../ui/Icon.jsx';

import styles from './MegaMenu.module.css';

/**
 * Editorial mega menu panel for one primary category (desktop disclosure pattern).
 * Rendered only while open or animating out, so its imagery loads on first open rather than
 * with the page. While closing it is `inert`: nothing hidden stays focusable.
 */
export default function MegaMenu({ id, item, open, onNavigate }) {
  const reducedMotion = useReducedMotion();
  const { mounted, visible, nodeRef } = usePresence(open, { reducedMotion });
  if (!mounted) return null;

  let order = 0;
  const next = () => ({ '--i': order++ });

  return (
    <div
      ref={nodeRef}
      id={id}
      className={styles.panel}
      data-visible={visible}
      inert={open ? undefined : true}
      data-testid={`mega-menu-${item.id}`}
    >
      <div className={styles.inner}>
        <div className={styles.intro}>
          <h2 className={styles.heading}>{item.label}</h2>
          <p className={styles.introText}>{item.menu.intro}</p>
        </div>

        {item.menu.groups.map((group) => (
          <div key={group.heading} className={styles.group}>
            <h3 className={styles.groupHeading}>{group.heading}</h3>
            <ul className={styles.links}>
              {group.links.map((link) => (
                <li key={link.to} className={styles.reveal} style={next()}>
                  <Link to={link.to} className={styles.link} onClick={onNavigate}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <ul className={styles.features}>
          {item.menu.features.map((feature, index) => (
            <li key={feature.id} className={styles.feature} style={{ '--f': index }}>
              <Link to={feature.to} className={styles.featureLink} onClick={onNavigate}>
                <span className={styles.media}>
                  <img
                    src={feature.image}
                    alt=""
                    width="800"
                    height="1000"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className={styles.featureEyebrow}>{feature.eyebrow}</span>
                <span className={styles.featureTitle}>{feature.title}</span>
                <span className={styles.featureCta}>
                  Discover <Icon icon={ArrowRight} size={14} className={styles.arrow} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
