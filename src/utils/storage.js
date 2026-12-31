// LocalStorage persistence for unlocked endings collection

const STORAGE_KEY = 'hell_aa_8000_endings_v1';

export function loadEndingCollection() {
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

export function countUnlockedEndings(collection) {
  return Object.keys(collection || {}).length;
}
