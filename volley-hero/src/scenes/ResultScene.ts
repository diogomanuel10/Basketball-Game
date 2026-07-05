import Phaser from 'phaser';
import { PALETTE, FONT } from '../ui/theme';
import { LEVELS_BY_ID, ORDERED_IDS } from '../levels';
import type { ScoreBreakdown } from '../game/scoring';
import type { ShotVerdict } from '../game/attack';

interface ResultData {
  levelId: string;
  breakdown: ScoreBreakdown;
  verdict: ShotVerdict;
  reason: string;
}

/** Post-rally overlay: stars, the "how you won" breakdown, retry / next. */
export class ResultScene extends Phaser.Scene {
  private result!: ResultData;

  constructor() {
    super('Result');
  }

  init(data: ResultData) {
    this.result = data;
  }

  create() {
    const { width, height } = this.scale;
    const { breakdown, reason } = this.result;
    const won = breakdown.won;

    // Dim backdrop
    this.add.rectangle(0, 0, width, height, 0x05070f, 0.72).setOrigin(0).setDepth(0);

    const cx = width / 2;
    const panelW = Math.min(360, width * 0.86);
    const panelH = 400;
    const panelY = height / 2 - panelH / 2;

    const g = this.add.graphics().setDepth(1);
    g.fillStyle(PALETTE.panel, 1);
    g.lineStyle(2, PALETTE.panelStroke, 1);
    g.fillRoundedRect(cx - panelW / 2, panelY, panelW, panelH, 18);
    g.strokeRoundedRect(cx - panelW / 2, panelY, panelW, panelH, 18);

    this.add
      .text(cx, panelY + 34, won ? 'POINT!' : 'RALLY LOST', {
        fontFamily: FONT,
        fontSize: '30px',
        color: won ? PALETTE.accent : '#ff6b6b',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(2);

    this.add
      .text(cx, panelY + 66, reason, {
        fontFamily: FONT,
        fontSize: '15px',
        color: PALETTE.textDim,
      })
      .setOrigin(0.5)
      .setDepth(2);

    // Stars
    this.drawStars(cx, panelY + 118, breakdown.stars);

    // Breakdown bars
    const rows: Array<[string, number]> = [
      ['Placement', breakdown.placement],
      ['Timing', breakdown.timing],
      ['Difficulty', breakdown.difficulty],
      ['Power', breakdown.power],
    ];
    let by = panelY + 168;
    for (const [label, v] of rows) {
      this.drawMeter(cx, by, panelW * 0.74, label, v);
      by += 30;
    }

    // Buttons
    const byBtn = panelY + panelH - 52;
    this.makeButton(cx - panelW * 0.26, byBtn, 'Retry', () => this.retry());

    const nextId = this.nextLevelId();
    if (won && nextId) {
      this.makeButton(cx + panelW * 0.26, byBtn, 'Next ›', () => {
        this.scene.stop('Game');
        this.scene.start('Game', { levelId: nextId });
        this.scene.stop();
      });
    } else {
      this.makeButton(cx + panelW * 0.26, byBtn, 'Levels', () => {
        this.scene.stop('Game');
        this.scene.start('LevelSelect');
        this.scene.stop();
      });
    }
  }

  private retry() {
    this.scene.stop('Game');
    this.scene.start('Game', { levelId: this.result.levelId });
    this.scene.stop();
  }

  private nextLevelId(): string | null {
    const idx = ORDERED_IDS.indexOf(this.result.levelId);
    const next = ORDERED_IDS[idx + 1];
    return next && LEVELS_BY_ID[next] ? next : null;
  }

  private drawStars(cx: number, y: number, stars: number) {
    const size = 44;
    for (let i = 0; i < 3; i++) {
      const t = this.add
        .text(cx + (i - 1) * (size + 6), y, '★', {
          fontFamily: FONT,
          fontSize: `${size}px`,
          color: i < stars ? PALETTE.star : PALETTE.starDim,
        })
        .setOrigin(0.5)
        .setDepth(2);
      if (i < stars) {
        t.setScale(0);
        this.tweens.add({
          targets: t,
          scale: 1,
          ease: 'Back.out',
          duration: 320,
          delay: 200 + i * 180,
        });
      }
    }
  }

  private drawMeter(cx: number, y: number, w: number, label: string, v: number) {
    this.add
      .text(cx - w / 2, y - 9, label, {
        fontFamily: FONT,
        fontSize: '12px',
        color: PALETTE.textDim,
      })
      .setDepth(2);
    this.add
      .text(cx + w / 2, y - 9, `${Math.round(v * 100)}`, {
        fontFamily: FONT,
        fontSize: '12px',
        color: PALETTE.text,
      })
      .setOrigin(1, 0)
      .setDepth(2);

    const g = this.add.graphics().setDepth(2);
    const barY = y + 8;
    g.fillStyle(0x1a2338, 1);
    g.fillRoundedRect(cx - w / 2, barY, w, 6, 3);
    g.fillStyle(PALETTE.hero, 1);
    g.fillRoundedRect(cx - w / 2, barY, Math.max(2, w * Phaser.Math.Clamp(v, 0, 1)), 6, 3);
  }

  private makeButton(x: number, y: number, label: string, onClick: () => void) {
    const w = 118;
    const h = 40;
    const g = this.add.graphics().setDepth(2);
    g.fillStyle(PALETTE.hero, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    const t = this.add
      .text(x, y, label, {
        fontFamily: FONT,
        fontSize: '17px',
        color: '#1a1200',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(3);
    t.setInteractive({ useHandCursor: true });
    this.add
      .rectangle(x, y, w, h, 0xffffff, 0.001)
      .setDepth(3)
      .setInteractive({ useHandCursor: true })
      .on('pointerup', onClick);
    void g;
  }
}
