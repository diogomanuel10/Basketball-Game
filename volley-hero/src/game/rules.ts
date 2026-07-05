// ---------------------------------------------------------------------------
// Volley Hero — shared rules module (brief §5)
//
// Tempo definitions, court geometry, named target zones (line / seam / deep
// corner / cross), and the little bits of volleyball IQ the level format leans
// on. Keeping these here means levels stay declarative and the "read" stays
// emergent from player positions rather than hand-coded per level.
// ---------------------------------------------------------------------------

import type { Court, Tempo, BlockPlayer } from './types';

/** Ball flight-time to the hero's contact, per set tempo (ms). */
export const TEMPO_FLIGHT_MS: Record<Tempo, number> = {
  high: 1400, // classic high outside set — big window
  medium: 1000,
  quick: 550, // middle "one" — tiny window
  slide: 700,
  serve: 1200,
};

/** How forgiving the approach window feels for a given tempo (multiplier). */
export const TEMPO_FORGIVENESS: Record<Tempo, number> = {
  high: 1.15,
  medium: 1.0,
  quick: 0.7,
  slide: 0.85,
  serve: 1.0,
};

// --- Court geometry -------------------------------------------------------
// Hero court:      y in [0, 1]   (0 = net, 1 = own endline)
// Opponent court:  y in [-1, 0]  (0 = net, -1 = their endline)
// x in [0, 1] for both (0 = left sideline, 1 = right sideline)

export const NET_Y = 0;

/** Named landing zones in the opponent court (negative y). The "hard" shots. */
export const ZONES = {
  lineLeft: makeRect(0.0, 0.16, -1.0, -0.55),
  lineRight: makeRect(0.84, 1.0, -1.0, -0.55),
  deepMiddle: makeRect(0.32, 0.68, -1.0, -0.7),
  sharpCrossLeft: makeRect(0.0, 0.22, -0.35, -0.05),
  sharpCrossRight: makeRect(0.78, 1.0, -0.35, -0.05),
  seam: makeRect(0.4, 0.6, -0.55, -0.2), // in front of / between defenders
} as const;

export type ZoneName = keyof typeof ZONES;

function makeRect(x0: number, x1: number, y0: number, y1: number): Court[] {
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

/** Standard even-odd point-in-polygon test in court space. */
export function pointInPolygon(p: Court, poly: Court[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    const intersects =
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function pointInAnyZone(p: Court, zones: Court[][]): boolean {
  return zones.some((z) => pointInPolygon(p, z));
}

/** Centroid of a polygon (used for aiming hints / difficulty scoring). */
export function centroid(poly: Court[]): Court {
  let x = 0;
  let y = 0;
  for (const pt of poly) {
    x += pt.x;
    y += pt.y;
  }
  return { x: x / poly.length, y: y / poly.length };
}

/**
 * Distance from a landing point to the *nearest safe middle* of the opponent
 * court. Shots into the middle are easy; shots to the edges/seams are hard.
 * Returns 0..~1, higher = harder placement.
 */
export function placementDifficulty(p: Court): number {
  const safe: Court = { x: 0.5, y: -0.5 };
  const dx = p.x - safe.x;
  const dy = p.y - safe.y;
  const d = Math.hypot(dx, dy);
  return Math.min(1, d / 0.75);
}

/**
 * The block "read": where are the gaps? Given the block players, return the
 * open x-lanes (as [start, end] fractions along the net) not covered by a
 * block player's shadow. The seam is emergent — it's whatever the block leaves.
 */
export function blockGaps(players: BlockPlayer[], shadow = 0.11): Array<[number, number]> {
  const covered = players
    .map((b) => [b.at.x - shadow, b.at.x + shadow] as [number, number])
    .sort((a, b) => a[0] - b[0]);

  const gaps: Array<[number, number]> = [];
  let cursor = 0;
  for (const [start, end] of covered) {
    if (start > cursor) gaps.push([cursor, Math.min(start, 1)]);
    cursor = Math.max(cursor, end);
  }
  if (cursor < 1) gaps.push([cursor, 1]);
  return gaps.filter(([a, b]) => b - a > 0.02);
}

/**
 * How much a block eats a shot travelling toward landing point `land` from the
 * hero contact at `contact`. Returns 0 (clean, no block in the way) .. 1
 * (stuffed). A block that is late or short eats less. This is the goalkeeper.
 */
export function blockCoverage(
  contact: Court,
  land: Court,
  players: BlockPlayer[],
): number {
  let worst = 0;
  for (const b of players) {
    // Where does the shot line cross the net plane (y = 0)?
    const t = (NET_Y - contact.y) / (land.y - contact.y);
    if (t <= 0 || t >= 1) continue; // ball doesn't cross net between the two
    const crossX = contact.x + (land.x - contact.x) * t;
    const dx = Math.abs(crossX - b.at.x);

    const timingPenalty = b.timing === 'on' ? 1 : b.timing === 'late' ? 0.55 : 0.75;
    const reach = 0.13 * b.height * timingPenalty;
    if (dx < reach) {
      const cover = (1 - dx / reach) * b.height * timingPenalty;
      worst = Math.max(worst, cover);
    }
  }
  return Math.min(1, worst);
}
