// ---------------------------------------------------------------------------
// Volley Hero — progression persistence (brief §7: localStorage for the MVP,
// graduate to Upstash/API later for cross-device save).
// ---------------------------------------------------------------------------

const KEY = 'volley-hero:progress:v1';

export interface Progress {
  /** best stars earned per level id */
  stars: Record<string, 0 | 1 | 2 | 3>;
  /** best 0..1 score per level id */
  best: Record<string, number>;
}

function empty(): Progress {
  return { stars: {}, best: {} };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return { stars: parsed.stars ?? {}, best: parsed.best ?? {} };
  } catch {
    return empty();
  }
}

function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private mode / quota — progress just won't persist */
  }
}

/** Record a run; keeps the best stars/score for the level. Returns updated. */
export function recordResult(
  levelId: string,
  stars: 0 | 1 | 2 | 3,
  score: number,
): Progress {
  const p = loadProgress();
  if ((p.stars[levelId] ?? 0) < stars) p.stars[levelId] = stars;
  if ((p.best[levelId] ?? 0) < score) p.best[levelId] = score;
  save(p);
  return p;
}

export function totalStars(p: Progress): number {
  return Object.values(p.stars).reduce<number>((a, b) => a + b, 0);
}

/** A level is unlocked once the previous one in order has been won (≥1 star). */
export function isUnlocked(p: Progress, orderedIds: string[], id: string): boolean {
  const idx = orderedIds.indexOf(id);
  if (idx <= 0) return true;
  const prev = orderedIds[idx - 1];
  return (p.stars[prev] ?? 0) >= 1;
}
