/**
 * Safe Web Storage access shared by the bag and wishlist providers. Every call tolerates storage
 * being unavailable (private mode, blocked, quota): reads return null, writes return false, and
 * the stores keep working in memory for the page.
 */
function area(kind) {
  try {
    return typeof window === 'undefined' ? null : window[kind];
  } catch {
    return null;
  }
}

export function readStored(key, kind = 'localStorage') {
  try {
    return area(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeStored(key, value, kind = 'localStorage') {
  try {
    const storage = area(kind);
    if (!storage) return false;
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStored(key, kind = 'localStorage') {
  try {
    area(kind)?.removeItem(key);
  } catch {
    // nothing to clean up
  }
}

/**
 * Reads the current key, or migrates a legacy value once: the legacy raw value is returned for
 * the caller to parse and the legacy key is removed (the caller then writes the current key).
 */
export function readWithMigration(key, legacy) {
  const current = readStored(key);
  if (current !== null) return { raw: current, migrated: false };
  const old = legacy ? readStored(legacy.key, legacy.kind) : null;
  if (old === null) return { raw: null, migrated: false };
  removeStored(legacy.key, legacy.kind);
  return { raw: old, migrated: true };
}
