# Volley Hero

> A Score Hero–style volleyball game. Swipe to execute the ball's next touch.

Every level is a frozen rally-state you inherit — *"you're the outside, 23–23,
ball's coming off a scramble dig, block's set on the line"* — and you swipe to
execute your contact. **Direction = placement, length = power, timing = your
contact window.** Win the rally, get starred on difficulty and cleanliness.

This is the **MVP vertical slice** from the project brief (build order §8, step 1):
the **Outside** position, the **ATTACK-vs-block** interaction, one 3/4
behind-the-attacker camera, **12 hand-authored levels**, and 3-star scoring —
built to answer the one question that gates everything else: *is the attack
swipe fun?*

## Run it

```bash
cd volley-hero
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build
```

Ships as a static PWA (installable, offline-capable) — drop `dist/` on Vercel or
any static host.

## How it plays

1. A set rises to your hitter. A **timing bar** sweeps toward the perfect
   contact window.
2. **Drag to aim** — direction picks placement across the opponent court, length
   sets power. A live reticle + trajectory shows the read; it turns **green**
   (kill), **amber** (tools off the block), or **red** (out / dug / stuffed).
3. **Release** inside the window to swing. A hard swing into a good block gets
   stuffed; a tip floats over but is easier to dig; the seam and the line are
   where the clean shots live.
4. Stars grade *how* you won — placement, timing, difficulty, power.

## Architecture

The load-bearing idea from the brief (§2): a position is not a separate game,
it's a **weighted lens over one shared skill library**. The code is structured
so adding a position later is re-weighting + one signature mechanic, not a
rewrite.

| Area | File | What it is |
|---|---|---|
| Level schema | `src/game/types.ts` | The `Level` JSON contract. Levels are **data**; the game is a level *player*. |
| Volleyball rules | `src/game/rules.ts` | Tempo timing, court geometry, named zones, block-gap/coverage reads. |
| ATTACK resolution | `src/game/attack.ts` | Pure block/in-out/dig logic — "the block is your goalkeeper". Drives both the live preview and the final shot. |
| Scoring | `src/game/scoring.ts` | Weighted placement/timing/difficulty/power blend → stars (brief §6). |
| Projection | `src/game/projection.ts` | The only pixel-aware module: court (x,y,z) → 2.5D screen (brief §3). |
| Player art | `src/game/playerSprites.ts` | Flat-vector volleyball players (spike / block / dig poses) as SVG textures. |
| Persistence | `src/game/storage.ts` | localStorage progress + sequential unlocks (brief §7). |
| Levels | `src/levels/outside-ch1.ts` | The 12 hand-authored Outside levels. |
| Scenes | `src/scenes/*` | Boot → LevelSelect → Game → Result (Phaser 3). |

## Tech

Phaser 3 + TypeScript + Vite, shipped as a standalone PWA — exactly the stack
the brief recommends (§7). No external asset loading: the court, net, players,
and ball are all generated from primitives / inline SVG, so the whole game is
self-contained.

## Not built yet (deliberately)

Per the brief, the level editor, other positions, and progression meta are
**out of scope until this slice is fun**. The schema and skill modules are
already shaped to absorb them: Libero = this engine minus ATTACK/BLOCK, Middle =
add the BLOCK signature, Setter = lean on a SET decision skill.
