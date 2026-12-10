import { Pause, Play } from 'lucide-react';

import IconButton from '../../../ui/IconButton.jsx';
import styles from '../hero.module.css';

/**
 * The hero's only control: play/pause (WCAG 2.2.2). Rendered only when a playable video exists —
 * never a decorative control that does nothing. Muted by default; no sound control, since no
 * soundtrack is authorised.
 */
export default function HeroVideoControls({ playing, status, onToggle }) {
  return (
    <div className={styles.controls} data-status={status}>
      <IconButton
        icon={playing ? Pause : Play}
        label={playing ? 'Pause campaign video' : 'Play campaign video'}
        variant="surface"
        aria-busy={status === 'loading' || undefined}
        onClick={onToggle}
      />
    </div>
  );
}
