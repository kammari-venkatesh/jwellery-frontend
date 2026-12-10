import { Fragment } from 'react';

import { useReducedMotion } from './motionContext.js';
import styles from './motion.module.css';
import { useInView } from './useInView.js';

/**
 * Editorial line-by-line reveal. Pass authored `lines` (an array) for intentional editorial
 * breaks; a plain string child renders as one line. Text stays real DOM text, so it is read
 * normally by assistive technology and never split into letters.
 */
export default function RevealText({
  as: Tag = 'p',
  lines,
  children,
  delay = 0,
  trigger = 'view',
  className = '',
  ...rest
}) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView({ disabled: reduced || trigger === 'mount' });
  const content = lines ?? [children];

  return (
    <Tag
      ref={ref}
      className={`${styles.revealText} ${className}`}
      data-revealed={inView}
      style={{ '--reveal-delay': `${delay}ms` }}
      {...rest}
    >
      {content.map((line, index) => (
        <Fragment key={index}>
          {/* A real space between lines keeps words apart in the accessible name and on copy. */}
          {index > 0 && ' '}
          <span className={styles.line}>
            <span className={styles.lineInner} style={{ '--line-index': index }}>
              {line}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
