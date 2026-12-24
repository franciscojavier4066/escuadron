import { buildHeroSprites } from './heroes-sprites.js';
import { buildMonSprites } from './monstruos-sprites.js';

// Dibuja una sola vez los sprites de héroes y monstruos.
export function prepararSprites() {
  try {
    buildHeroSprites();
    buildMonSprites();
  } catch (e) {
    console.error(e);
  }
}
