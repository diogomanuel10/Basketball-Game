// ---------------------------------------------------------------------------
// Volley Hero — 2.5D projection (brief §3: "3/4 behind-the-attacker, not side-on")
//
// The whole physics model is arcs + contact detection in normalized court
// space. This module is the ONLY place that knows about screen pixels: it maps
// court (x, y) + world height z into screen coordinates with a faked
// perspective so the player can read the block, the open floor, and swipe the
// shot into the gap.
//
// Court space:
//   x: 0 = left sideline, 1 = right sideline
//   y: 1 = hero endline (near camera) .. 0 = net .. -1 = opponent endline (far)
//   z: world height, 0 = floor (1.0 ~= net-tape height)
// ---------------------------------------------------------------------------

import type { Court } from './types';

export interface ScreenPoint {
  sx: number;
  sy: number;
  /** perspective scale at this depth (1 = near, ~0.4 = far). Size sprites by this. */
  scale: number;
}

export class Projection {
  constructor(
    public width: number,
    public height: number,
  ) {}

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  /** Perspective warp of depth t∈[0,1]; concave so far rows bunch to the horizon. */
  private warp(t: number): number {
    const c = Math.min(1, Math.max(0, t));
    return 1 - Math.pow(1 - c, 1.8);
  }

  /** Perspective scale (horizontal + sprite size) at a given court y. */
  scaleAt(y: number): number {
    const t = (1 - y) / 2; // y=1 -> 0 (near), y=-1 -> 1 (far)
    return 1 - 0.6 * this.warp(t);
  }

  /** Project a court point at world height z (default floor) to the screen. */
  project(p: Court, z = 0): ScreenPoint {
    const W = this.width;
    const H = this.height;
    const t = (1 - p.y) / 2;
    const q = this.warp(t);

    const scale = 1 - 0.6 * q;
    const courtHalfWidth = 0.82 * W * 0.5;

    const sx = W * 0.5 + (p.x - 0.5) * 2 * courtHalfWidth * scale;
    let sy = H * (0.9 - 0.74 * q);

    // Height lifts the point toward the top of the screen, damped by distance.
    sy -= z * H * 0.17 * scale;

    return { sx, sy, scale };
  }

  /** Convenience: just the ground pixel for a court point. */
  ground(p: Court): { x: number; y: number } {
    const s = this.project(p, 0);
    return { x: s.sx, y: s.sy };
  }
}
