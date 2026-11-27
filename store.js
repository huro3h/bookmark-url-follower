export const HISTORY_PER_BOOKMARK = 5;

export const DEFAULTS = {
  watched: [],
  history: [],
  modes: {},
};

export const DEFAULT_MODE = "host";

export function migrateModes({ mode, watched = [], modes = {} }) {
  const next = { ...modes };
  if (mode === "any") for (const id of watched) next[id] ??= "any";
  return next;
}

export function modeOf(modes, id) {
  return modes[id] ?? DEFAULT_MODE;
}

export function load() {
  return chrome.storage.local.get(DEFAULTS);
}

export function shouldFollow(from, to, mode) {
  let a, b;
  try {
    a = new URL(from);
    b = new URL(to);
  } catch {
    return false;
  }
  if (b.protocol !== "http:" && b.protocol !== "https:") return false;
  if (mode === "any") return a.href !== b.href;
  return a.host !== b.host;
}

export function trimHistory(history) {
  const counts = new Map();
  return history.filter(({ bookmarkId }) => {
    const n = (counts.get(bookmarkId) ?? 0) + 1;
    counts.set(bookmarkId, n);
    return n <= HISTORY_PER_BOOKMARK;
  });
}
