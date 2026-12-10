import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router';

import { useReducedMotion } from '../../motion/motionContext.js';
import Icon from '../../ui/Icon.jsx';

import styles from './AnnouncementBar.module.css';

const ROTATE_MS = 6000;

function Message({ item }) {
  const content = (
    <>
      <span>{item.text}</span>
      {item.to && <Icon icon={ArrowRight} size={14} className={styles.arrow} />}
    </>
  );
  return item.to ? (
    <Link to={item.to} className={styles.link}>
      {content}
    </Link>
  ) : (
    <span className={styles.link}>{content}</span>
  );
}

/**
 * Slim charcoal announcement strip. One message renders statically. Several messages rotate
 * every 6s with a crossfade; rotation pauses on hover or focus and has a visible pause control
 * (WCAG 2.2.2). Under reduced motion it never rotates on its own.
 */
export default function AnnouncementBar({ items }) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const rotating = items.length > 1;
  const running = rotating && !paused && !hovered && !reducedMotion;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), ROTATE_MS);
    return () => clearInterval(timer);
  }, [running, items.length]);

  if (items.length === 0) return null;

  return (
    <aside
      className={styles.bar}
      aria-label="Announcements"
      data-testid="announcement-bar"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      {rotating ? (
        <div className={styles.track}>
          {items.map((item, i) => (
            <div
              key={item.id}
              className={styles.slide}
              data-active={i === index}
              aria-hidden={i !== index}
              inert={i !== index ? true : undefined}
            >
              <Message item={item} />
            </div>
          ))}
          <button
            type="button"
            className={styles.pause}
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play announcements' : 'Pause announcements'}
          >
            <Icon icon={paused ? Play : Pause} size={12} />
          </button>
        </div>
      ) : (
        <p className={styles.single}>
          <Message item={items[0]} />
        </p>
      )}
    </aside>
  );
}
