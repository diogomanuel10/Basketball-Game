// ---------------------------------------------------------------------------
// Volley Hero — Outside, Chapter 1 (brief §4: the MVP vertical slice)
//
// 12 hand-authored ATTACK-vs-block levels. Each is a frozen rally-state you
// inherit; you swipe your contact. Difficulty escalates: open floor -> single
// block -> pick-a-side -> seam reading -> bad passes -> tooling a set double
// block -> back-row bomb -> quick tempo -> 23-23 match point.
//
// Court: x 0(left)..1(right); opponent floor y 0(net)..-1(their endline).
// ---------------------------------------------------------------------------

import type { Level, Court } from '../game/types';

// Whole in-bounds opponent court — the base "landed in" polygon.
const FULL_COURT: Court[] = [
  { x: 0.03, y: -0.03 },
  { x: 0.97, y: -0.03 },
  { x: 0.97, y: -0.98 },
  { x: 0.03, y: -0.98 },
];

// Deep third only (forces you past the defenders).
const DEEP: Court[] = [
  { x: 0.03, y: -0.62 },
  { x: 0.97, y: -0.62 },
  { x: 0.97, y: -0.98 },
  { x: 0.03, y: -0.98 },
];

export const OUTSIDE_CH1: Level[] = [
  {
    id: 'outside-ch1-01',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 1,
    narrative: {
      scoreContext: '5–2, first set',
      setup: "Perfect high ball off the pass. No block up. Just put it away — swipe where you want it.",
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.14, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 320 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.14, y: 0.12 }, tempo: 'high', quality: 0.95 },
    block: { players: [] },
    floorDefense: [{ at: { x: 0.5, y: -0.75 }, range: 0.12 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.4, timing: 0.35, difficulty: 0.1, power: 0.15 },
      oneStar: 0.35,
      twoStar: 0.62,
      threeStar: 0.82,
    },
  },
  {
    id: 'outside-ch1-02',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 2,
    narrative: {
      scoreContext: '9–7, first set',
      setup: 'One blocker steps in front of you. Swing around it — angle or line, your call.',
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.15, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 300 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.15, y: 0.12 }, tempo: 'high', quality: 0.9 },
    block: { players: [{ at: { x: 0.2, y: 0.02 }, height: 0.8, timing: 'on' }] },
    floorDefense: [{ at: { x: 0.55, y: -0.7 }, range: 0.13 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.45, timing: 0.3, difficulty: 0.1, power: 0.15 },
      oneStar: 0.38,
      twoStar: 0.64,
      threeStar: 0.85,
    },
  },
  {
    id: 'outside-ch1-03',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 3,
    narrative: {
      scoreContext: '14–12, first set',
      setup: "Blocker's cheating to the line. The cross-court angle is wide open — take it.",
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.16, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 290 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.16, y: 0.12 }, tempo: 'high', quality: 0.88 },
    block: { players: [{ at: { x: 0.12, y: 0.02 }, height: 0.85, timing: 'on' }] },
    floorDefense: [{ at: { x: 0.7, y: -0.55 }, range: 0.12 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.5, timing: 0.25, difficulty: 0.1, power: 0.15 },
      oneStar: 0.4,
      twoStar: 0.66,
      threeStar: 0.86,
    },
  },
  {
    id: 'outside-ch1-04',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 4,
    narrative: {
      scoreContext: '18–18, first set',
      setup: "Now they've slid to take the angle. The line is yours — down the sideline, deep.",
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.16, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 280 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.16, y: 0.12 }, tempo: 'high', quality: 0.85 },
    block: { players: [{ at: { x: 0.28, y: 0.02 }, height: 0.85, timing: 'on' }] },
    floorDefense: [{ at: { x: 0.5, y: -0.5 }, range: 0.14 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.5, timing: 0.25, difficulty: 0.1, power: 0.15 },
      oneStar: 0.4,
      twoStar: 0.67,
      threeStar: 0.87,
    },
  },
  {
    id: 'outside-ch1-05',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 5,
    narrative: {
      scoreContext: '21–19, first set',
      setup: 'Double block up. There is a seam between their hands — thread it or go around.',
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.17, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 270 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.17, y: 0.12 }, tempo: 'high', quality: 0.85 },
    block: {
      players: [
        { at: { x: 0.14, y: 0.02 }, height: 0.82, timing: 'on' },
        { at: { x: 0.32, y: 0.02 }, height: 0.8, timing: 'late' },
      ],
    },
    floorDefense: [{ at: { x: 0.68, y: -0.55 }, range: 0.13 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.5, timing: 0.25, difficulty: 0.15, power: 0.1 },
      oneStar: 0.42,
      twoStar: 0.68,
      threeStar: 0.88,
    },
  },
  {
    id: 'outside-ch1-06',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 6,
    narrative: {
      scoreContext: '24–22, first set — set point',
      setup: "Faster set, medium tempo. Smaller window. Don't be late.",
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.16, y: 0.2 },
      approachWindow: { idealMs: 0, toleranceMs: 200 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.16, y: 0.12 }, tempo: 'medium', quality: 0.82 },
    block: { players: [{ at: { x: 0.2, y: 0.02 }, height: 0.85, timing: 'on' }] },
    floorDefense: [{ at: { x: 0.62, y: -0.6 }, range: 0.13 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.4, timing: 0.4, difficulty: 0.1, power: 0.1 },
      oneStar: 0.42,
      twoStar: 0.68,
      threeStar: 0.88,
    },
  },
  {
    id: 'outside-ch1-07',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 7,
    narrative: {
      scoreContext: '3–5, second set',
      setup: "Shanky pass pulls the set off the net and tight. Ugly ball — just find a way to score.",
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.22, y: 0.24 },
      approachWindow: { idealMs: 0, toleranceMs: 250 },
    },
    incoming: { from: { x: 0.35, y: 0.3 }, to: { x: 0.22, y: 0.08 }, tempo: 'medium', quality: 0.45 },
    block: { players: [{ at: { x: 0.26, y: 0.02 }, height: 0.9, timing: 'on' }] },
    floorDefense: [{ at: { x: 0.6, y: -0.6 }, range: 0.14 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.45, timing: 0.25, difficulty: 0.2, power: 0.1 },
      oneStar: 0.42,
      twoStar: 0.68,
      threeStar: 0.88,
    },
  },
  {
    id: 'outside-ch1-08',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 8,
    narrative: {
      scoreContext: '11–11, second set',
      setup: 'Their defense sits mid-court. Only the deep corners count now — swing deep.',
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.16, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 260 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.16, y: 0.12 }, tempo: 'high', quality: 0.85 },
    block: { players: [{ at: { x: 0.2, y: 0.02 }, height: 0.82, timing: 'on' }] },
    floorDefense: [
      { at: { x: 0.4, y: -0.45 }, range: 0.16 },
      { at: { x: 0.68, y: -0.45 }, range: 0.16 },
    ],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [DEEP] },
    stars: {
      weights: { placement: 0.45, timing: 0.25, difficulty: 0.2, power: 0.1 },
      oneStar: 0.42,
      twoStar: 0.68,
      threeStar: 0.88,
    },
  },
  {
    id: 'outside-ch1-09',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 9,
    narrative: {
      scoreContext: '17–16, second set',
      setup: "Solid on-time double block, well-formed. Tool it off their hands or tip it over — a hard swing gets stuffed.",
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.17, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 240 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.17, y: 0.12 }, tempo: 'high', quality: 0.8 },
    block: {
      players: [
        { at: { x: 0.16, y: 0.02 }, height: 0.92, timing: 'on' },
        { at: { x: 0.34, y: 0.02 }, height: 0.9, timing: 'on' },
      ],
    },
    floorDefense: [{ at: { x: 0.7, y: -0.7 }, range: 0.13 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.4, timing: 0.25, difficulty: 0.25, power: 0.1 },
      oneStar: 0.44,
      twoStar: 0.7,
      threeStar: 0.9,
    },
  },
  {
    id: 'outside-ch1-10',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 10,
    narrative: {
      scoreContext: '22–22, second set',
      setup: 'Back-row set — you swing from behind the 3-metre line. Longer flight, more court, hit through the seam.',
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.3, y: 0.52 },
      approachWindow: { idealMs: 0, toleranceMs: 230 },
    },
    incoming: { from: { x: 0.5, y: 0.2 }, to: { x: 0.3, y: 0.42 }, tempo: 'high', quality: 0.82 },
    block: {
      players: [
        { at: { x: 0.4, y: 0.02 }, height: 0.85, timing: 'on' },
        { at: { x: 0.58, y: 0.02 }, height: 0.82, timing: 'late' },
      ],
    },
    floorDefense: [{ at: { x: 0.5, y: -0.6 }, range: 0.15 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.4, timing: 0.3, difficulty: 0.2, power: 0.1 },
      oneStar: 0.44,
      twoStar: 0.7,
      threeStar: 0.9,
    },
  },
  {
    id: 'outside-ch1-11',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 11,
    narrative: {
      scoreContext: '24–23, second set — match point against you',
      setup: 'They served short and you got a fast, low set. Quick tempo, tiny window. Rip it before the block forms.',
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.16, y: 0.2 },
      approachWindow: { idealMs: 0, toleranceMs: 150 },
    },
    incoming: { from: { x: 0.42, y: 0.18 }, to: { x: 0.16, y: 0.1 }, tempo: 'quick', quality: 0.85 },
    block: { players: [{ at: { x: 0.22, y: 0.02 }, height: 0.8, timing: 'late' }] },
    floorDefense: [{ at: { x: 0.6, y: -0.6 }, range: 0.14 }],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.35, timing: 0.45, difficulty: 0.1, power: 0.1 },
      oneStar: 0.44,
      twoStar: 0.7,
      threeStar: 0.9,
    },
  },
  {
    id: 'outside-ch1-12',
    campaign: 'OUTSIDE',
    chapter: 1,
    order: 12,
    narrative: {
      scoreContext: '23–23, third set',
      setup: "Everything on this swing. Tight double block, defense deep, bad-ish pass. Find the clean shot. Be the hero.",
    },
    skill: 'ATTACK',
    hero: {
      position: { x: 0.18, y: 0.22 },
      approachWindow: { idealMs: 0, toleranceMs: 200 },
    },
    incoming: { from: { x: 0.44, y: 0.26 }, to: { x: 0.18, y: 0.1 }, tempo: 'medium', quality: 0.6 },
    block: {
      players: [
        { at: { x: 0.16, y: 0.02 }, height: 0.9, timing: 'on' },
        { at: { x: 0.34, y: 0.02 }, height: 0.88, timing: 'on' },
      ],
    },
    floorDefense: [
      { at: { x: 0.72, y: -0.65 }, range: 0.14 },
      { at: { x: 0.45, y: -0.75 }, range: 0.14 },
    ],
    winCondition: { type: 'BALL_LANDS_IN', validZones: [FULL_COURT] },
    stars: {
      weights: { placement: 0.45, timing: 0.3, difficulty: 0.25, power: 0.1 },
      oneStar: 0.46,
      twoStar: 0.72,
      threeStar: 0.92,
    },
  },
];
