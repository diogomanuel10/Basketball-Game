// ---------------------------------------------------------------------------
// Volley Hero — scoring model (brief §6)
//
// A rally win is pass/fail on winCondition. Stars grade *how* you won, blended
// from placement / timing / difficulty / power with per-level weights, so a
// PASS level scores mostly on placement while an ATTACK level rewards timing +
// placement. Three stars should require a genuinely good decision, not a win.
// ---------------------------------------------------------------------------

import type { Level, Court } from './types';
import { placementDifficulty, TEMPO_FORGIVENESS } from './rules';

export interface ShotOutcome {
  landed: Court;
  /** true if winCondition satisfied */
  won: boolean;
  /** ms from the ideal contact time (signed); undefined if no timing window */
  timingErrorMs?: number;
  /** 0..1 power the player committed to on the swipe */
  power: number;
  /** 0..1 how much block ate the shot (0 = clean past it) */
  blockCoverage: number;
}

export interface ScoreBreakdown {
  placement: number;
  timing: number;
  difficulty: number;
  power: number;
  total: number; // 0..1 weighted blend
  stars: 0 | 1 | 2 | 3;
  won: boolean;
}

/** Inherent authored difficulty of a level, 0..1. Raises the star ceiling. */
export function levelDifficulty(level: Level): number {
  const quality = 1 - level.incoming.quality; // worse pass -> harder
  const onBlock =
    level.block.players.filter((b) => b.timing === 'on').length /
    Math.max(1, level.block.players.length);
  const tempoStress = 1 - TEMPO_FORGIVENESS[level.incoming.tempo];
  const blockSize = Math.min(1, level.block.players.length / 3);
  return clamp01(0.4 * quality + 0.3 * onBlock + 0.15 * tempoStress + 0.15 * blockSize);
}

export function scoreShot(level: Level, outcome: ShotOutcome): ScoreBreakdown {
  const w = normalizeWeights(level.stars.weights);

  // Placement — closeness to the hardest valid target (edges/seams), but only
  // rewarded when the ball actually stayed in.
  const placement = outcome.won ? placementDifficulty(outcome.landed) : 0;

  // Timing — proximity to idealMs. No window -> full marks.
  let timing = 1;
  if (outcome.timingErrorMs !== undefined && level.hero.approachWindow) {
    const tol = level.hero.approachWindow.toleranceMs;
    timing = clamp01(1 - Math.abs(outcome.timingErrorMs) / tol);
  }

  // Difficulty — authored ceiling. Discounted if you didn't actually beat the
  // block (a clean win vs a good block is what earns the difficulty credit).
  const difficulty = levelDifficulty(level) * (outcome.won ? 1 : 0.3);

  // Power — risk/reward. Only counts if it stayed in.
  const power = outcome.won ? outcome.power : 0;

  const total = clamp01(
    w.placement * placement + w.timing * timing + w.difficulty * difficulty + w.power * power,
  );

  const stars = starsFor(total, level, outcome.won);
  return { placement, timing, difficulty, power, total, stars, won: outcome.won };
}

function starsFor(total: number, level: Level, won: boolean): 0 | 1 | 2 | 3 {
  if (!won) return 0;
  const t = level.stars;
  if (total >= t.threeStar) return 3;
  if (total >= t.twoStar) return 2;
  if (total >= t.oneStar) return 1;
  return 1; // a win is always at least one star
}

function normalizeWeights(w: Level['stars']['weights']) {
  const sum = w.placement + w.timing + w.difficulty + w.power || 1;
  return {
    placement: w.placement / sum,
    timing: w.timing / sum,
    difficulty: w.difficulty / sum,
    power: w.power / sum,
  };
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}
