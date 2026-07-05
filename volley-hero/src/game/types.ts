// ---------------------------------------------------------------------------
// Volley Hero — Level schema (brief §5)
//
// Levels are DATA. The game is a level *player*; a level is a JSON document.
// This module is the single source of truth for that schema. The MVP only
// exercises OUTSIDE / ATTACK, but the full type surface is defined up front so
// the level format never has to break as the other positions come online.
// ---------------------------------------------------------------------------

export type Position =
  | 'OUTSIDE'
  | 'OPPOSITE'
  | 'MIDDLE'
  | 'SETTER'
  | 'LIBERO'
  | 'SERVER';

export type Skill = 'ATTACK' | 'PASS' | 'DIG' | 'SET' | 'BLOCK' | 'SERVE';

export type Tempo = 'high' | 'medium' | 'quick' | 'slide' | 'serve';

export type BlockTiming = 'early' | 'on' | 'late';

/**
 * Court coordinate system: normalized 0..1 on each axis, from the attacking
 * hero's point of view.
 *   x: 0 = left sideline, 1 = right sideline
 *   y: 0 = net,           1 = own endline
 * The *opponent* floor lives at negative y (0 = net, -1 = their endline). The
 * attack has to land in their court, so target zones use negative y.
 */
export interface Court {
  x: number;
  y: number;
}

export interface ApproachWindow {
  /** center of the perfect-timing window, ms after the set peaks */
  idealMs: number;
  /** half-width of the acceptable window, ms */
  toleranceMs: number;
}

export interface Hero {
  position: Court;
  approachWindow?: ApproachWindow;
}

export interface Incoming {
  from: Court;
  to: Court;
  tempo: Tempo;
  /** 0..1 — a bad pass/set makes the level harder */
  quality: number;
}

export interface BlockPlayer {
  at: Court;
  /** 0..1 reach above the net — how much of the ball's line it eats */
  height: number;
  timing: BlockTiming;
}

export interface Block {
  players: BlockPlayer[];
}

export interface FloorDefender {
  at: Court;
  /** normalized pickup radius */
  range: number;
}

export interface Teammate {
  role: Position;
  at: Court;
  available: boolean;
}

export type WinType = 'BALL_LANDS_IN' | 'POINT_WON' | 'CLEAN_PASS_TO_TARGET';

export interface WinCondition {
  type: WinType;
  /** polygons of acceptable landing zones (opponent court, negative y) */
  validZones?: Court[][];
  /** for PASS/SET precision goals */
  target?: Court;
}

export interface StarThresholds {
  /** each metric normalized 0..1; final score is a weighted blend */
  weights: { placement: number; timing: number; difficulty: number; power: number };
  oneStar: number;
  twoStar: number;
  threeStar: number;
}

export interface Level {
  id: string;
  campaign: Position;
  chapter: number;
  order: number;

  narrative: {
    scoreContext: string;
    setup: string;
  };

  skill: Skill;
  hero: Hero;
  incoming: Incoming;
  block: Block;
  floorDefense: FloorDefender[];
  teammates?: Teammate[];
  winCondition: WinCondition;
  stars: StarThresholds;
}
