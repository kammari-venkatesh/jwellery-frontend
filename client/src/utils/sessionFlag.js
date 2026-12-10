/**
 * Session-scoped boolean flags (sessionStorage). Storage can be unavailable (privacy modes,
 * sandboxed frames) — reads then return false and writes are ignored, never throwing.
 */
export function readSessionFlag(key) {
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeSessionFlag(key, value) {
  try {
    if (value) window.sessionStorage.setItem(key, '1');
    else window.sessionStorage.removeItem(key);
  } catch {
    /* storage unavailable: the flag simply does not persist */
  }
}
