import type { Level } from '../game/types';
import { OUTSIDE_CH1 } from './outside-ch1';

// The MVP ships the Outside chapter-1 slice. As positions come online, append
// their level packs here — the game is a level *player* and doesn't care which
// campaign a level belongs to.
export const ALL_LEVELS: Level[] = [...OUTSIDE_CH1];

export const LEVELS_BY_ID: Record<string, Level> = Object.fromEntries(
  ALL_LEVELS.map((l) => [l.id, l]),
);

export const ORDERED_IDS: string[] = ALL_LEVELS.map((l) => l.id);
