import Phaser from 'phaser';
import { PALETTE, FONT } from '../ui/theme';

/** Title / tap-to-start. No asset loading — the game renders from primitives. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);

    this.add
      .text(width / 2, height * 0.34, 'VOLLEY', {
        fontFamily: FONT,
        fontSize: `${Math.min(96, width * 0.2)}px`,
        color: PALETTE.text,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.34 + Math.min(88, width * 0.185), 'HERO', {
        fontFamily: FONT,
        fontSize: `${Math.min(96, width * 0.2)}px`,
        color: PALETTE.accent,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.58, 'Swipe to execute the next touch.', {
        fontFamily: FONT,
        fontSize: '18px',
        color: PALETTE.textDim,
      })
      .setOrigin(0.5);

    const tap = this.add
      .text(width / 2, height * 0.74, 'TAP TO PLAY', {
        fontFamily: FONT,
        fontSize: '22px',
        color: PALETTE.text,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: tap,
      alpha: 0.3,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    this.input.once('pointerdown', () => this.scene.start('LevelSelect'));
  }
}
