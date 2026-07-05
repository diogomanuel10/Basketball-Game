import Phaser from 'phaser';
import { PALETTE, FONT } from '../ui/theme';
import { Projection } from '../game/projection';
import { LEVELS_BY_ID } from '../levels';
import type { Court, Level } from '../game/types';
import { TEMPO_FLIGHT_MS, TEMPO_FORGIVENESS } from '../game/rules';
import { aimFromSwipe, contactPoint, evaluateShot, type Evaluation } from '../game/attack';
import { scoreShot, type ShotOutcome } from '../game/scoring';
import { recordResult } from '../game/storage';
import { loadPlayerTextures, PLAYER_TEX, VB_W, VB_H } from '../game/playerSprites';

type Phase = 'intro' | 'set' | 'flying' | 'done';

interface Vec3 {
  x: number; // court x
  y: number; // court y
  z: number; // world height
}

const CONTACT_Z = 1.18;

export class GameScene extends Phaser.Scene {
  private levelId!: string;
  private level!: Level;
  private proj!: Projection;

  private staticG!: Phaser.GameObjects.Graphics;
  private dynG!: Phaser.GameObjects.Graphics;
  private banner!: Phaser.GameObjects.Text;
  private bannerPanel!: Phaser.GameObjects.Graphics;
  private bannerScore!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;

  private phase: Phase = 'intro';
  private setStart = 0;
  private contactTime = 0;
  private effTol = 0;
  private flightMs = 0;

  private contact!: Court;
  private ball: Vec3 = { x: 0.5, y: 0.5, z: 0 };

  // input / aim
  private dragging = false;
  private dragStart = new Phaser.Math.Vector2();
  private dragNow = new Phaser.Math.Vector2();
  private ref = 300;

  // flight animation
  private flightFrom: Vec3 = { x: 0, y: 0, z: 0 };
  private flightTo: Vec3 = { x: 0, y: 0, z: 0 };
  private flightPeak = 0.6;
  private flightStart = 0;
  private flightDur = 650;
  private pendingEval: Evaluation | null = null;
  private pendingOutcome: ShotOutcome | null = null;

  constructor() {
    super('Game');
  }

  init(data: { levelId: string }) {
    this.levelId = data.levelId;
    this.level = LEVELS_BY_ID[this.levelId];
  }

  preload() {
    if (!this.textures.exists(PLAYER_TEX.heroSpike)) loadPlayerTextures(this.load);
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(PALETTE.bg);
    this.proj = new Projection(width, height);
    this.ref = 0.4 * Math.min(width, height);

    this.contact = contactPoint(this.level);
    this.flightMs = TEMPO_FLIGHT_MS[this.level.incoming.tempo];
    const tol = this.level.hero.approachWindow?.toleranceMs ?? 250;
    this.effTol = tol * TEMPO_FORGIVENESS[this.level.incoming.tempo];

    this.staticG = this.add.graphics().setDepth(1);
    this.dynG = this.add.graphics().setDepth(7);
    this.drawStatic();
    this.addPlayers();

    this.buildUi();
    this.setupInput();

    // Brief "read the moment" beat, then the set goes up.
    this.ball = { x: this.level.incoming.from.x, y: this.level.incoming.from.y, z: 0.2 };
    this.time.delayedCall(900, () => this.startSet());

    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));
  }

  private onResize() {
    // Simplest robust relayout on orientation change: rebuild the scene.
    if (this.phase === 'intro' || this.phase === 'set') this.scene.restart({ levelId: this.levelId });
  }

  // -------------------------------------------------------------- UI + input

  private buildUi() {
    const { width, height } = this.scale;

    const back = this.add
      .text(18, 16, '‹ levels', { fontFamily: FONT, fontSize: '16px', color: PALETTE.textDim })
      .setDepth(11)
      .setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.scene.start('LevelSelect'));

    this.add
      .text(width - 18, 16, `#${this.level.order}`, {
        fontFamily: FONT,
        fontSize: '16px',
        color: PALETTE.textDim,
      })
      .setOrigin(1, 0)
      .setDepth(11);

    // Narrative "moment" card, pinned to the top so it never sits on the court.
    this.bannerPanel = this.add.graphics().setDepth(10);
    this.bannerScore = this.add
      .text(width / 2, height * 0.045, this.level.narrative.scoreContext.toUpperCase(), {
        fontFamily: FONT,
        fontSize: '13px',
        color: PALETTE.accent,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)
      .setDepth(11);
    this.banner = this.add
      .text(width / 2, height * 0.045 + 22, this.level.narrative.setup, {
        fontFamily: FONT,
        fontSize: '15px',
        color: PALETTE.text,
        align: 'center',
        wordWrap: { width: width * 0.8 },
        lineSpacing: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(11);

    const b = this.banner.getBounds();
    const top = this.bannerScore.getBounds().top - 10;
    const bottom = b.bottom + 12;
    this.bannerPanel.fillStyle(0x05070f, 0.62);
    this.bannerPanel.lineStyle(1, PALETTE.panelStroke, 0.5);
    this.bannerPanel.fillRoundedRect(width * 0.06, top, width * 0.88, bottom - top, 12);
    this.bannerPanel.strokeRoundedRect(width * 0.06, top, width * 0.88, bottom - top, 12);

    this.hint = this.add
      .text(width / 2, height * 0.955, 'Drag to aim · time your release', {
        fontFamily: FONT,
        fontSize: '14px',
        color: PALETTE.textDim,
      })
      .setOrigin(0.5)
      .setDepth(11);
  }

  private setupInput() {
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.phase !== 'set' && this.phase !== 'intro') return;
      this.dragging = true;
      this.dragStart.set(p.x, p.y);
      this.dragNow.set(p.x, p.y);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.dragging) this.dragNow.set(p.x, p.y);
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.dragNow.set(p.x, p.y);
      if (this.phase === 'set') this.commitSwipe();
    });
  }

  private startSet() {
    if (this.phase !== 'intro') return;
    this.phase = 'set';
    this.setStart = this.time.now;
    this.contactTime = this.setStart + this.flightMs;
    this.tweens.add({
      targets: [this.banner, this.bannerScore, this.bannerPanel],
      alpha: 0.0,
      delay: 900,
      duration: 500,
    });
  }

  // ---------------------------------------------------------------- resolve

  private commitSwipe() {
    const err = this.time.now - this.contactTime;
    const absErr = Math.abs(err);
    const dx = this.dragNow.x - this.dragStart.x;
    const dy = this.dragNow.y - this.dragStart.y;

    // Whiffed the window entirely -> mishit.
    if (absErr > 2 * this.effTol || Math.hypot(dx, dy) < this.ref * 0.06) {
      this.resolveMishit(err);
      return;
    }

    const { target, power } = aimFromSwipe(dx, dy, this.ref);

    // Timing quality: 1 in the perfect band, decays through the contact band.
    const contactQ = absErr <= this.effTol ? 1 : Math.max(0, 1 - (absErr - this.effTol) / this.effTol);
    const scatter = (1 - contactQ) * 0.13 + (1 - this.level.incoming.quality) * 0.07;
    const scattered: Court = {
      x: clampC(target.x + rand(scatter), 0.02, 0.98),
      y: clampC(target.y + rand(scatter) * 0.6, -0.99, -0.05),
    };
    const effPower = Phaser.Math.Clamp(power * (0.6 + 0.4 * contactQ), 0, 1);

    const evalr = evaluateShot(this.level, scattered, effPower);

    const outcome: ShotOutcome = {
      landed: evalr.landed,
      won: evalr.won,
      timingErrorMs: err,
      power: effPower,
      blockCoverage: evalr.coverage,
    };

    this.launchAttack(evalr, outcome);
  }

  private resolveMishit(err: number) {
    // Too early -> into the net; too late -> shanked off the hand behind you.
    const early = err < 0;
    const end: Vec3 = early
      ? { x: this.contact.x, y: 0.0, z: 0.55 }
      : { x: this.contact.x + 0.05, y: 0.7, z: 0.0 };
    const evalr: Evaluation = {
      verdict: 'out',
      won: false,
      coverage: 0,
      landed: { x: end.x, y: end.y },
      reason: early ? 'Too early — into the net' : 'Too late — mishit',
    };
    const outcome: ShotOutcome = {
      landed: evalr.landed,
      won: false,
      timingErrorMs: err,
      power: 0,
      blockCoverage: 0,
    };
    this.flightPeak = early ? 0.7 : 1.2;
    this.beginFlight({ ...this.contact, z: CONTACT_Z }, end, evalr, outcome);
  }

  private launchAttack(evalr: Evaluation, outcome: ShotOutcome) {
    const from: Vec3 = { x: this.contact.x, y: this.contact.y, z: CONTACT_Z };
    let to: Vec3;
    const isTip = outcome.power < 0.32;

    switch (evalr.verdict) {
      case 'blocked':
        to = { x: this.contact.x + rand(0.06), y: this.contact.y + 0.35, z: 0.0 };
        this.flightPeak = 0.9;
        break;
      case 'out':
        to = { x: evalr.landed.x, y: Math.min(evalr.landed.y, -1.02), z: 0.0 };
        this.flightPeak = isTip ? 1.4 : 0.6;
        break;
      default:
        to = { x: evalr.landed.x, y: evalr.landed.y, z: 0.0 };
        this.flightPeak = isTip ? 1.5 : 0.45 + (1 - outcome.power) * 0.5;
    }
    this.beginFlight(from, to, evalr, outcome);
  }

  private beginFlight(from: Vec3, to: Vec3, evalr: Evaluation, outcome: ShotOutcome) {
    this.phase = 'flying';
    this.flightFrom = from;
    this.flightTo = to;
    this.flightStart = this.time.now;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    this.flightDur = Phaser.Math.Clamp(360 + dist * 520, 380, 900);
    this.pendingEval = evalr;
    this.pendingOutcome = outcome;
    this.hint.setText('');
  }

  private finishFlight() {
    this.phase = 'done';
    const level = this.level;
    const outcome = this.pendingOutcome!;
    const evalr = this.pendingEval!;
    const breakdown = scoreShot(level, outcome);
    recordResult(level.id, breakdown.stars, breakdown.total);

    this.time.delayedCall(360, () => {
      this.scene.launch('Result', {
        levelId: level.id,
        breakdown,
        verdict: evalr.verdict,
        reason: evalr.reason,
      });
      this.scene.pause();
    });
  }

  // ----------------------------------------------------------------- update

  update() {
    const now = this.time.now;

    if (this.phase === 'set') {
      // Set arcs from the pass up to the contact point above the hero.
      const p = Phaser.Math.Clamp((now - this.setStart) / this.flightMs, 0, 1);
      this.ball = this.arc(
        { ...this.level.incoming.from, z: 0.2 },
        { x: this.contact.x, y: this.contact.y, z: CONTACT_Z },
        Math.min(1, p),
        0.7,
      );
      // Ball hangs at the apex through the window, then drops if not hit.
      if (now > this.contactTime + 2 * this.effTol) {
        this.resolveMishit(2 * this.effTol + 1);
      }
    } else if (this.phase === 'flying') {
      const p = Phaser.Math.Clamp((now - this.flightStart) / this.flightDur, 0, 1);
      this.ball = this.arc(this.flightFrom, this.flightTo, p, this.flightPeak);
      if (p >= 1) this.finishFlight();
    }

    this.drawDynamic();
  }

  private arc(from: Vec3, to: Vec3, p: number, peak: number): Vec3 {
    const z = from.z * (1 - p) + to.z * p + peak * 4 * p * (1 - p);
    return {
      x: from.x + (to.x - from.x) * p,
      y: from.y + (to.y - from.y) * p,
      z: Math.max(0, z),
    };
  }

  // --------------------------------------------------------------- rendering

  private drawStatic() {
    const g = this.staticG;
    g.clear();
    const P = this.proj;

    // Court halves
    this.fillCourtQuad(g, PALETTE.courtOpp, 0.06, 0.94, 0.0, -1.0);
    this.fillCourtQuad(g, PALETTE.courtHero, 0.06, 0.94, 1.0, 0.0);

    // Lines
    g.lineStyle(2, PALETTE.courtLine, 0.85);
    this.strokeCourtLine(g, { x: 0.06, y: 1 }, { x: 0.06, y: -1 });
    this.strokeCourtLine(g, { x: 0.94, y: 1 }, { x: 0.94, y: -1 });
    this.strokeCourtLine(g, { x: 0.06, y: 1 }, { x: 0.94, y: 1 });
    this.strokeCourtLine(g, { x: 0.06, y: -1 }, { x: 0.94, y: -1 });
    // 3-metre lines
    g.lineStyle(1.5, PALETTE.courtLine, 0.4);
    this.strokeCourtLine(g, { x: 0.06, y: 0.33 }, { x: 0.94, y: 0.33 });
    this.strokeCourtLine(g, { x: 0.06, y: -0.33 }, { x: 0.94, y: -0.33 });

    // Net on its own layer so players can sit in front of / behind it by depth.
    const netG = this.add.graphics().setDepth(3);
    this.drawNet(netG);
    void P;
  }

  /** Place the illustrated player sprites at the right court depths. */
  private addPlayers() {
    // Defenders (far, behind the net).
    for (const d of this.level.floorDefense) {
      this.addPlayer(PLAYER_TEX.awayDig, d.at, 210, 2);
    }
    // Blockers at the net (drawn just past it, arms over the tape).
    for (const b of this.level.block.players) {
      const heightScale = 0.9 + (b.height - 0.8) * 0.6;
      this.addPlayer(PLAYER_TEX.awayBlock, { x: b.at.x, y: -0.03 }, 235 * heightScale, 4);
    }
    // Hero, nearest the camera, on top.
    this.addPlayer(PLAYER_TEX.heroSpike, this.level.hero.position, 240, 6);
  }

  private addPlayer(tex: string, at: Court, baseHeightPx: number, depth: number) {
    const p = this.proj.project(at, 0);
    const h = baseHeightPx * p.scale;
    const w = h * (VB_W / VB_H);
    this.add
      .image(p.sx, p.sy, tex)
      .setOrigin(0.5, 1)
      .setDisplaySize(w, h)
      .setDepth(depth);
  }

  private fillCourtQuad(
    g: Phaser.GameObjects.Graphics,
    color: number,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
  ) {
    const a = this.proj.ground({ x: x0, y: y0 });
    const b = this.proj.ground({ x: x1, y: y0 });
    const c = this.proj.ground({ x: x1, y: y1 });
    const d = this.proj.ground({ x: x0, y: y1 });
    g.fillStyle(color, 1);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.lineTo(c.x, c.y);
    g.lineTo(d.x, d.y);
    g.closePath();
    g.fillPath();
  }

  private strokeCourtLine(g: Phaser.GameObjects.Graphics, a: Court, b: Court) {
    const pa = this.proj.ground(a);
    const pb = this.proj.ground(b);
    g.beginPath();
    g.moveTo(pa.x, pa.y);
    g.lineTo(pb.x, pb.y);
    g.strokePath();
  }

  private drawNet(g: Phaser.GameObjects.Graphics) {
    const leftBot = this.proj.project({ x: 0.04, y: 0 }, 0);
    const rightBot = this.proj.project({ x: 0.96, y: 0 }, 0);
    const leftTop = this.proj.project({ x: 0.04, y: 0 }, 1.0);
    const rightTop = this.proj.project({ x: 0.96, y: 0 }, 1.0);

    // Posts
    g.lineStyle(4, 0xcfd8ee, 1);
    g.beginPath();
    g.moveTo(leftBot.sx, leftBot.sy);
    g.lineTo(leftTop.sx, leftTop.sy);
    g.moveTo(rightBot.sx, rightBot.sy);
    g.lineTo(rightTop.sx, rightTop.sy);
    g.strokePath();

    // Mesh
    g.lineStyle(1, PALETTE.netMesh, 0.5);
    const cols = 22;
    for (let i = 0; i <= cols; i++) {
      const f = i / cols;
      const x = 0.04 + f * 0.92;
      const bot = this.proj.project({ x, y: 0 }, 0.62);
      const top = this.proj.project({ x, y: 0 }, 1.0);
      g.beginPath();
      g.moveTo(bot.sx, bot.sy);
      g.lineTo(top.sx, top.sy);
      g.strokePath();
    }
    const rows = 4;
    for (let j = 0; j <= rows; j++) {
      const z = 0.62 + (j / rows) * 0.38;
      const a = this.proj.project({ x: 0.04, y: 0 }, z);
      const b = this.proj.project({ x: 0.96, y: 0 }, z);
      g.beginPath();
      g.moveTo(a.sx, a.sy);
      g.lineTo(b.sx, b.sy);
      g.strokePath();
    }

    // Tape (top band)
    g.lineStyle(3, PALETTE.netTape, 1);
    g.beginPath();
    g.moveTo(leftTop.sx, leftTop.sy);
    g.lineTo(rightTop.sx, rightTop.sy);
    g.strokePath();
  }

  private drawDynamic() {
    const g = this.dynG;
    g.clear();

    // Live aim preview while dragging in the set phase.
    if (this.dragging && this.phase === 'set') this.drawAim(g);

    // Timing bar while the set is up.
    if (this.phase === 'set') this.drawTimingBar(g);

    // The ball + its shadow.
    this.drawBall(g);
  }

  private drawBall(g: Phaser.GameObjects.Graphics) {
    const groundPt = this.proj.project({ x: this.ball.x, y: this.ball.y }, 0);
    const airPt = this.proj.project({ x: this.ball.x, y: this.ball.y }, this.ball.z);
    const r = Phaser.Math.Clamp(13 * airPt.scale, 5, 18);

    // Shadow shrinks as the ball rises.
    const shadowScale = Phaser.Math.Clamp(1 - this.ball.z * 0.35, 0.4, 1);
    g.fillStyle(PALETTE.shadow, 0.22 * shadowScale);
    g.fillEllipse(groundPt.sx, groundPt.sy, r * 2.2 * shadowScale, r * 0.9 * shadowScale);

    g.fillStyle(PALETTE.ball, 1);
    g.fillCircle(airPt.sx, airPt.sy, r);
    g.lineStyle(1.5, PALETTE.ballLine, 0.8);
    g.strokeCircle(airPt.sx, airPt.sy, r);
    g.beginPath();
    g.moveTo(airPt.sx - r, airPt.sy);
    g.lineTo(airPt.sx + r, airPt.sy);
    g.moveTo(airPt.sx, airPt.sy - r);
    g.lineTo(airPt.sx, airPt.sy + r);
    g.strokePath();
  }

  private drawAim(g: Phaser.GameObjects.Graphics) {
    const dx = this.dragNow.x - this.dragStart.x;
    const dy = this.dragNow.y - this.dragStart.y;
    if (Math.hypot(dx, dy) < this.ref * 0.06) return;

    const { target, power } = aimFromSwipe(dx, dy, this.ref);
    const evalr = evaluateShot(this.level, target, power);

    const color =
      evalr.verdict === 'kill'
        ? PALETTE.aimGood
        : evalr.verdict === 'tooled'
          ? PALETTE.aimHard
          : PALETTE.aimBad;

    // Trajectory from contact to target (dotted).
    const from = this.proj.project({ x: this.contact.x, y: this.contact.y }, CONTACT_Z);
    const to = this.proj.project(target, 0);
    const peak = power < 0.32 ? 1.4 : 0.5;
    g.lineStyle(2, color, 0.5);
    let prev: { x: number; y: number } | null = null;
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const z = CONTACT_Z * (1 - t) + peak * 4 * t * (1 - t);
      const cx = this.contact.x + (target.x - this.contact.x) * t;
      const cy = this.contact.y + (target.y - this.contact.y) * t;
      const sp = this.proj.project({ x: cx, y: cy }, Math.max(0, z));
      if (prev && i % 2 === 0) {
        g.beginPath();
        g.moveTo(prev.x, prev.y);
        g.lineTo(sp.sx, sp.sy);
        g.strokePath();
      }
      prev = { x: sp.sx, y: sp.sy };
    }

    // Landing reticle.
    const reticleScale = to.scale;
    g.lineStyle(3, color, 0.95);
    g.strokeCircle(to.sx, to.sy, 18 * reticleScale);
    g.lineStyle(2, color, 0.5);
    g.strokeCircle(to.sx, to.sy, 28 * reticleScale);

    // Power pips near the contact.
    const pips = Math.round(power * 5);
    for (let i = 0; i < 5; i++) {
      g.fillStyle(i < pips ? color : 0x33405f, 1);
      g.fillRect(from.sx - 30 + i * 13, from.sy + 22, 9, 6);
    }
  }

  private drawTimingBar(g: Phaser.GameObjects.Graphics) {
    const { width, height } = this.scale;
    const barW = width * 0.6;
    const barH = 12;
    const x0 = (width - barW) / 2;
    const y = height * 0.9;

    const total = this.flightMs + 2 * this.effTol;
    const now = this.time.now - this.setStart;
    const frac = Phaser.Math.Clamp(now / total, 0, 1);

    const idealC = this.flightMs / total;
    const good = this.effTol / total;

    // Track
    g.fillStyle(0x1a2338, 1);
    g.fillRoundedRect(x0, y, barW, barH, 6);
    // Contact band (yellow) then perfect band (green)
    g.fillStyle(0x4a5636, 1);
    g.fillRect(x0 + (idealC - 2 * good) * barW, y, 4 * good * barW, barH);
    g.fillStyle(0x2f7a4f, 1);
    g.fillRect(x0 + (idealC - good) * barW, y, 2 * good * barW, barH);

    // Sweeping marker
    g.fillStyle(PALETTE.ball, 1);
    g.fillRect(x0 + frac * barW - 2, y - 4, 4, barH + 8);
  }
}

function rand(mag: number): number {
  return (Math.random() * 2 - 1) * mag;
}
function clampC(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
