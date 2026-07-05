import Phaser from 'phaser';
import { PALETTE, FONT } from '../ui/theme';
import { ALL_LEVELS, ORDERED_IDS } from '../levels';
import { loadProgress, totalStars, isUnlocked, type Progress } from '../game/storage';

/** Score Hero-style level grid: stars per level, sequential unlocks. */
export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelect');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);
    const progress = loadProgress();

    this.add
      .text(width / 2, height * 0.09, 'OUTSIDE — CHAPTER 1', {
        fontFamily: FONT,
        fontSize: '22px',
        color: PALETTE.text,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const maxStars = ALL_LEVELS.length * 3;
    this.add
      .text(width / 2, height * 0.09 + 30, `★ ${totalStars(progress)} / ${maxStars}`, {
        fontFamily: FONT,
        fontSize: '18px',
        color: PALETTE.star,
      })
      .setOrigin(0.5);

    const cols = 3;
    const rows = Math.ceil(ALL_LEVELS.length / cols);
    const areaTop = height * 0.2;
    const areaBottom = height * 0.94;
    const areaH = areaBottom - areaTop;
    const cardW = Math.min(150, (width * 0.9) / cols - 12);
    const cardH = Math.min(120, areaH / rows - 12);
    const gapX = (width * 0.9 - cardW * cols) / (cols + 1);
    const startX = width * 0.05 + gapX;
    const gapY = (areaH - cardH * rows) / (rows + 1);

    ALL_LEVELS.forEach((level, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = startX + c * (cardW + gapX) + cardW / 2;
      const y = areaTop + gapY + r * (cardH + gapY) + cardH / 2;
      this.makeCard(level.id, level.order, x, y, cardW, cardH, progress);
    });
  }

  private makeCard(
    id: string,
    order: number,
    x: number,
    y: number,
    w: number,
    h: number,
    progress: Progress,
  ) {
    const unlocked = isUnlocked(progress, ORDERED_IDS, id);
    const stars = progress.stars[id] ?? 0;

    const g = this.add.graphics();
    g.fillStyle(unlocked ? PALETTE.panel : PALETTE.bg, 1);
    g.lineStyle(2, unlocked ? PALETTE.panelStroke : 0x1a2338, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 12);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 12);

    this.add
      .text(x, y - h * 0.18, unlocked ? String(order) : '🔒', {
        fontFamily: FONT,
        fontSize: `${Math.round(h * 0.34)}px`,
        color: unlocked ? PALETTE.text : PALETTE.textDim,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    // Star row
    const starSize = Math.round(h * 0.16);
    const starY = y + h * 0.28;
    for (let s = 0; s < 3; s++) {
      this.add
        .text(x + (s - 1) * (starSize + 4), starY, '★', {
          fontFamily: FONT,
          fontSize: `${starSize}px`,
          color: s < stars ? PALETTE.star : PALETTE.starDim,
        })
        .setOrigin(0.5);
    }

    if (unlocked) {
      const zone = this.add
        .rectangle(x, y, w, h, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });
      zone.on('pointerup', () => {
        this.scene.start('Game', { levelId: id });
      });
    }
  }
}
