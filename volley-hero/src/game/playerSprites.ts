// ---------------------------------------------------------------------------
// Volley Hero — player sprites
//
// Illustrated, flat-vector volleyball players (brief §9: stylized/flat treatment)
// rendered as SVG and rasterized into Phaser textures. Three poses matching the
// three on-court roles the MVP needs:
//   - spike : the hero, back-to-camera, arm cocked to hit (3/4 behind view)
//   - block : opponents at the net, both arms penetrating over the tape
//   - dig   : opponent floor defender, low platform/ready stance
//
// Limbs are drawn as thick round-capped strokes over a jersey torso, which
// reads as a real athlete far better than primitives while staying tiny/vector.
// ---------------------------------------------------------------------------

export type Pose = 'spike' | 'block' | 'dig';

export interface Kit {
  jersey: string;
  jerseyDark: string;
  shorts: string;
  skin: string;
  hair: string;
  number: string;
}

export const HOME_KIT: Kit = {
  jersey: '#ffcf5c',
  jerseyDark: '#e0a92f',
  shorts: '#12203a',
  skin: '#e7b08a',
  hair: '#2c2320',
  number: '7',
};

export const AWAY_KIT: Kit = {
  jersey: '#e8556b',
  jerseyDark: '#b53b4f',
  shorts: '#2a1030',
  skin: '#d99e78',
  hair: '#1d1a1a',
  number: '4',
};

// Shared viewBox; ground line at y=350, centred on x=110. Every pose is drawn
// so the figure's feet sit on the ground line and it's horizontally centred.
export const VB_W = 220;
export const VB_H = 360;

// Rasterization multiple: the <img> renders the SVG at this multiple of the
// viewBox so the texture stays crisp when scaled up near the camera.
const RES = 3;

function limb(pts: Array<[number, number]>, color: string, w: number): string {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function spike(k: Kit): string {
  const s = k.skin;
  return `
    ${limb([[104, 232], [92, 292], [104, 344]], s, 20)}
    ${limb([[124, 232], [140, 288], [150, 340]], s, 20)}
    <path d="M86 224 h48 v28 a8 8 0 0 1 -8 8 h-32 a8 8 0 0 1 -8 -8 z" fill="${k.shorts}"/>
    <!-- torso / jersey (back view) -->
    <path d="M86 150 q24 -14 48 0 l6 78 q-30 12 -60 0 z" fill="${k.jersey}"/>
    <path d="M86 150 q24 -14 48 0 l3 26 q-27 -10 -54 0 z" fill="${k.jerseyDark}" opacity="0.5"/>
    <text x="110" y="205" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="${k.jerseyDark}" text-anchor="middle">${k.number}</text>
    <!-- left arm out for balance -->
    ${limb([[90, 158], [64, 188], [54, 214]], s, 17)}
    <!-- right arm cocked high to spike -->
    ${limb([[130, 156], [150, 96], [150, 44]], s, 17)}
    <circle cx="150" cy="40" r="12" fill="${s}"/>
    <!-- head + hair (back of head) -->
    <circle cx="110" cy="120" r="26" fill="${s}"/>
    <path d="M84 118 a26 26 0 0 1 52 0 q-26 -20 -52 0 z" fill="${k.hair}"/>
    <path d="M84 118 q26 14 52 0 v-6 q-26 12 -52 0 z" fill="${k.hair}"/>
    <!-- shoes -->
    <path d="M96 344 q-14 2 -14 10 h26 v-8 z" fill="#f4f6fb"/>
    <path d="M146 340 q16 0 18 9 l-26 3 -2 -8 z" fill="#f4f6fb"/>
  `;
}

function block(k: Kit): string {
  const s = k.skin;
  return `
    ${limb([[98, 236], [92, 296], [96, 344]], s, 20)}
    ${limb([[122, 236], [128, 296], [124, 344]], s, 20)}
    <path d="M88 228 h44 v26 a8 8 0 0 1 -8 8 h-28 a8 8 0 0 1 -8 -8 z" fill="${k.shorts}"/>
    <!-- torso (front view) -->
    <path d="M84 152 q26 -14 52 0 l6 80 q-32 12 -64 0 z" fill="${k.jersey}"/>
    <path d="M110 150 v82" stroke="${k.jerseyDark}" stroke-width="3" opacity="0.4"/>
    <!-- both arms straight up, penetrating over the net -->
    ${limb([[92, 158], [84, 86], [82, 30]], s, 17)}
    ${limb([[128, 158], [136, 86], [138, 30]], s, 17)}
    <!-- open hands (fingers) -->
    <g stroke="${s}" stroke-width="6" stroke-linecap="round">
      <path d="M82 34 v-16 M76 34 v-12 M88 34 v-12"/>
      <path d="M138 34 v-16 M132 34 v-12 M144 34 v-12"/>
    </g>
    <!-- head + hair -->
    <circle cx="110" cy="122" r="26" fill="${s}"/>
    <path d="M84 120 a26 26 0 0 1 52 0 q-26 -22 -52 0 z" fill="${k.hair}"/>
    <path d="M84 122 q10 -6 10 6 M136 122 q-10 -6 -10 6" fill="${k.hair}"/>
    <!-- shoes -->
    <path d="M96 344 q-14 2 -14 10 h28 v-8 z" fill="#f4f6fb"/>
    <path d="M124 344 q14 2 14 10 h-28 v-8 z" fill="#f4f6fb"/>
  `;
}

function dig(k: Kit): string {
  const s = k.skin;
  return `
    <!-- wide bent-knee stance -->
    ${limb([[96, 224], [58, 286], [56, 344]], s, 20)}
    ${limb([[124, 224], [162, 286], [164, 344]], s, 20)}
    <path d="M84 214 h52 v26 a8 8 0 0 1 -8 8 h-36 a8 8 0 0 1 -8 -8 z" fill="${k.shorts}"/>
    <!-- torso leaning forward over the platform -->
    <path d="M86 150 q26 -12 52 2 l4 66 q-30 12 -60 0 z" fill="${k.jersey}"/>
    <path d="M110 150 v70" stroke="${k.jerseyDark}" stroke-width="3" opacity="0.4"/>
    <!-- both arms joined into a platform, extended forward-low -->
    ${limb([[92, 160], [120, 196], [168, 214]], s, 16)}
    ${limb([[126, 158], [140, 190], [172, 210]], s, 16)}
    <ellipse cx="172" cy="212" rx="13" ry="9" fill="${s}" transform="rotate(20 172 212)"/>
    <!-- head + hair -->
    <circle cx="102" cy="128" r="25" fill="${s}"/>
    <path d="M78 126 a25 25 0 0 1 50 0 q-25 -20 -50 0 z" fill="${k.hair}"/>
    <!-- shoes -->
    <path d="M56 344 q-14 2 -14 10 h28 v-8 z" fill="#f4f6fb"/>
    <path d="M164 344 q14 2 14 10 h-28 v-8 z" fill="#f4f6fb"/>
  `;
}

function body(pose: Pose, kit: Kit): string {
  switch (pose) {
    case 'spike':
      return spike(kit);
    case 'block':
      return block(kit);
    case 'dig':
      return dig(kit);
  }
}

/** Full SVG document string for a posed player, sized for crisp rasterization. */
export function playerSvg(pose: Pose, kit: Kit): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${VB_W * RES}" height="${VB_H * RES}" viewBox="0 0 ${VB_W} ${VB_H}">
    <ellipse cx="110" cy="350" rx="46" ry="12" fill="#000" opacity="0.22"/>
    ${body(pose, kit)}
  </svg>`;
}

/** URL-encoded data: URL that decodes correctly in an <img> element. */
export function playerDataUrl(pose: Pose, kit: Kit): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(playerSvg(pose, kit));
}

/** Texture keys registered by loadPlayerTextures(). */
export const PLAYER_TEX = {
  heroSpike: 'p-hero-spike',
  awayBlock: 'p-away-block',
  awayDig: 'p-away-dig',
} as const;

/**
 * Queue all player textures onto a scene loader (call from preload). Uses the
 * image loader (not load.svg) so the URL-encoded SVG decodes via an <img>,
 * rasterized at the explicit width/height baked into the document.
 */
export function loadPlayerTextures(load: Phaser.Loader.LoaderPlugin) {
  load.image(PLAYER_TEX.heroSpike, playerDataUrl('spike', HOME_KIT));
  load.image(PLAYER_TEX.awayBlock, playerDataUrl('block', AWAY_KIT));
  load.image(PLAYER_TEX.awayDig, playerDataUrl('dig', AWAY_KIT));
}
