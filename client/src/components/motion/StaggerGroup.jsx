import { Children } from 'react';

import { useReducedMotion } from './motionContext.js';
import styles from './motion.module.css';
import { useInView } from './useInView.js';

/**
 * Coordinated child entrances. The group observes the viewport once; each child's delay is
 * index × step, capped at `maxDelay` so long lists never feel slow.
 */
export default function StaggerGroup({
  as: Tag = 'div',
  itemAs: ItemTag = 'div',
  step,
  maxDelay,
  className = '',
  itemClassName = '',
  children,
  ...rest
}) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView({ disabled: reduced, threshold: 0.1 });
  const groupStyle = {
    ...(step !== undefined ? { '--group-step': `${step}ms` } : {}),
    ...(maxDelay !== undefined ? { '--group-max': `${maxDelay}ms` } : {}),
  };

  return (
    <Tag ref={ref} className={className} data-revealed={inView} style={groupStyle} {...rest}>
      {Children.toArray(children).map((child, index) => (
        <ItemTag
          key={child.key ?? index}
          className={`${styles.staggerItem} ${itemClassName}`}
          style={{ '--stagger-index': index }}
        >
          {child}
        </ItemTag>
      ))}
    </Tag>
  );
}
