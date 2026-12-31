// LocalStorage persistence for unlocked endings collection (v2 clean reset)

const STORAGE_KEY = 'hell_aa_8000_endings_v2';
const LEGACY_KEYS = ['hell_aa_8000_endings_v1', 'hell_aa_8000_muted_v1'];
const RESET_MARKER_KEY = 'hell_aa_8000_reset_v2';

function runOneTimeResetIfNeeded() {
  try {
    if (localStorage.getItem(RESET_MARKER_KEY) === '1') return;
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(RESET_MARKER_KEY, '1');
  } catch {
    // Ignore storage access errors
  }
}

export function loadEndingCollection() {
  runOneTimeResetIfNeeded();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveUnlockedEnding(endingId, stats) {
  const current = loadEndingCollection();
  const prev = current[endingId];
  const nextEntry = {
    unlockedAt: prev?.unlockedAt || Date.now(),
    plays: (prev?.plays || 0) + 1,
    bestNetCost:
      typeof prev?.bestNetCost === 'number'
        ? Math.min(prev.bestNetCost, stats.netCost)
        : stats.netCost,
    lastNetCost: stats.netCost,
  };
  const updated = { ...current, [endingId]: nextEntry };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues
  }
  return updated;
}

export function resetAllPlayerMemory() {
  try {
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(RESET_MARKER_KEY, '1');
  } catch {
    // Ignore storage errors
  }
  return {};
}

export function countUnlockedEndings(collection) {
  return Object.keys(collection || {}).length;
}
