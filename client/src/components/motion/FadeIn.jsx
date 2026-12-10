import { useReducedMotion } from './motionContext.js';
import styles from './motion.module.css';
import { useInView } from './useInView.js';

/** Opacity entrance with optional small rise; viewport-triggered or immediate. */
export default function FadeIn({
  as: Tag = 'div',
  rise = true,
  trigger = 'view',
  delay = 0,
  className = '',
  children,
  ...rest
}) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView({ disabled: reduced || trigger === 'mount' });
  return (
    <Tag
      ref={ref}
      className={`${styles.fadeIn} ${className}`}
      data-rise={rise}
      data-revealed={inView}
      style={{ '--reveal-delay': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
