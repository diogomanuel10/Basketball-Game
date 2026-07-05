import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { LevelSelectScene } from './scenes/LevelSelectScene';
import { GameScene } from './scenes/GameScene';
import { ResultScene } from './scenes/ResultScene';
import { PALETTE } from './ui/theme';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: PALETTE.bg,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: '100%',
    height: '100%',
  },
  render: { antialias: true, roundPixels: false },
  input: { activePointers: 1 },
  scene: [BootScene, LevelSelectScene, GameScene, ResultScene],
};

// eslint-disable-next-line no-new
new Phaser.Game(config);

// Register the service worker for offline/PWA once, in production builds.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline is best-effort */
    });
  });
}
