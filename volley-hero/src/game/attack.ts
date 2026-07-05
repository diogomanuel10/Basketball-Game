// ---------------------------------------------------------------------------
// Volley Hero — ATTACK resolution (brief §3: "the block is your goalkeeper")
//
// Pure functions, no Phaser. Given a level, the hero's contact point, an aim
// target and a committed power, decide what happens to the ball: does it beat
// the block, land in a valid zone, and stay off the defenders' platforms?
//
// The same evaluator drives the live aim preview (so the player sees the read)
// and the final resolution (with timing scatter applied first).
// ---------------------------------------------------------------------------

import type { Level, Court } from './types';
import { blockCoverage, pointInAnyZone } from './rules';

export type ShotVerdict = 'kill' | 'tooled' | 'blocked' | 'out' | 'dug';

export interface Evaluation {
  verdict: ShotVerdict;
  won: boolean;
  coverage: number; // 0..1 how much block ate the shot
  landed: Court; // possibly nudged (tooled shots deflect)
  reason: string; // short human label for UI
}

/** A tip/roll shot: floats over the block instead of driving through it. */
const TIP_POWER = 0.32;

/** The contact point the hero swings from, derived from their court position. */
export function contactPoint(level: Level): Court {
  const p = level.hero.position;
  // Front-row hitters contact right at the net; back-row hitters swing from deep.
  const y = p.y <= 0.32 ? 0.05 : p.y - 0.04;
  return { x: p.x, y };
}

/**
 * Evaluate an attack. `target` is the intended landing point (opponent court,
 * negative y); `power` 0..1 is how hard the swing is.
 */
export function evaluateShot(level: Level, target: Court, power: number): Evaluation {
  const contact = contactPoint(level);
  const cov = blockCoverage(contact, target, level.block.players);
  const isTip = power < TIP_POWER;

  // --- The block interaction (the goalkeeper) ---
  if (!isTip && cov > 0.6) {
    return { verdict: 'blocked', won: false, coverage: cov, landed: contact, reason: 'Stuffed by the block' };
  }

  let landed = target;
  let tooled = false;
  if (!isTip && cov > 0.34) {
    // Tools off the hands — deflects wide/deep, still in but less controlled.
    tooled = true;
    const push = (cov - 0.34) * 0.5;
    const dir = target.x >= 0.5 ? 1 : -1;
    landed = { x: clamp(target.x + dir * push, 0.02, 0.98), y: clamp(target.y - push * 0.3, -0.99, -0.05) };
  }

  // --- In or out ---
  const zones = level.winCondition.validZones ?? [];
  if (zones.length > 0 && !pointInAnyZone(landed, zones)) {
    return { verdict: 'out', won: false, coverage: cov, landed, reason: 'Wide — out of bounds' };
  }

  // --- Floor defense: hard, well-placed shots are harder to dig ---
  for (const d of level.floorDefense) {
    const dist = Math.hypot(landed.x - d.at.x, landed.y - d.at.y);
    const effRange = d.range * (isTip ? 1.15 : 1 - 0.4 * power);
    if (dist < effRange) {
      return { verdict: 'dug', won: false, coverage: cov, landed, reason: 'Dug up — defense read it' };
    }
  }

  return {
    verdict: tooled ? 'tooled' : 'kill',
    won: true,
    coverage: cov,
    landed,
    reason: tooled ? 'Tooled off the block!' : isTip ? 'Tip drops in!' : 'Kill!',
  };
}

/**
 * Map a swipe vector (screen px, y-down) to an aim target + power.
 * Up-and-across = deep to that side; short flick = a tip near the net.
 */
export function aimFromSwipe(dx: number, dy: number, ref: number): { target: Court; power: number } {
  const up = Math.max(0, -dy) / ref;
  const power = clamp(Math.hypot(dx, dy) / ref, 0, 1);
  const target: Court = {
    x: clamp(0.5 + (dx / ref) * 0.62, 0.02, 0.98),
    y: -clamp(0.14 + up * 0.85, 0.06, 0.99),
  };
  return { target, power };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
