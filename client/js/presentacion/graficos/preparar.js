import { buildGlaciarSprites } from './glaciar-sprites.js';
import { buildHeroSprites } from './heroes-sprites.js';
import { buildMeteoSprites } from './meteoritos-sprites.js';
import { buildPesteSprites } from './peste-sprites.js';
import { buildTormentaSprites } from './tormenta-sprites.js';
import { buildMonSprites } from './monstruos-sprites.js';

// Dibuja una sola vez los sprites de héroes, monstruos y meteoritos.
export function prepararSprites() {
  try {
    buildHeroSprites();
    buildMonSprites();
    buildMeteoSprites();
    buildGlaciarSprites();
    buildPesteSprites();
    buildTormentaSprites();
  } catch (e) {
    console.error(e);
  }
}
