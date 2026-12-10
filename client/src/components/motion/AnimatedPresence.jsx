import { useReducedMotion } from './motionContext.js';
import styles from './motion.module.css';
import { usePresence } from './usePresence.js';

/** Mounts children with an entrance and keeps them mounted until their exit transition ends. */
export default function AnimatedPresence({
  show,
  variant = 'fade',
  as: Tag = 'div',
  className = '',
  children,
  ...rest
}) {
  const reducedMotion = useReducedMotion();
  const { mounted, visible, nodeRef } = usePresence(show, { reducedMotion });
  if (!mounted) return null;
  return (
    <Tag
      ref={nodeRef}
      className={`${styles.presence} ${className}`}
      data-variant={variant}
      data-visible={visible}
      {...rest}
    >
      {children}
    </Tag>
  );
}
