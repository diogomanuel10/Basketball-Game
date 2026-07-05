// Flat, stylized palette (brief §9: flat treatment ships fastest for the MVP).
// Numbers are 0xRRGGBB for Phaser; strings for CSS/DOM where needed.

export const PALETTE = {
  bg: 0x0b1020,
  bgDeep: 0x070a16,

  courtHero: 0x2a4a6f, // near half (your side)
  courtOpp: 0x1d3350, // far half (their side)
  courtLine: 0xe8eefc,
  netTape: 0xf4f6fb,
  netMesh: 0x9fb2d8,

  hero: 0xffcf5c,
  heroDark: 0xd6a531,
  blockPlayer: 0xff6b6b,
  blockDark: 0xc44a4a,
  defender: 0x7ce0c0,

  ball: 0xffffff,
  ballLine: 0x1a2438,
  shadow: 0x000000,

  aimGood: 0x6ce0a0,
  aimHard: 0xffd166,
  aimBad: 0xff6b6b,

  text: '#e8eefc',
  textDim: '#93a1c4',
  accent: '#ffcf5c',
  star: '#ffd34d',
  starDim: '#33405f',
  panel: 0x121a30,
  panelStroke: 0x2b3a5e,
} as const;

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
