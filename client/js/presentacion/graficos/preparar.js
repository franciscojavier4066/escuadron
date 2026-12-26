import { buildGlaciarSprites } from './glaciar-sprites.js';
import { buildHeroSprites } from './heroes-sprites.js';
import { buildMeteoSprites } from './meteoritos-sprites.js';
import { buildPesteSprites } from './peste-sprites.js';
import { buildAsedioSprites } from './asedio-sprites.js';
import { buildHordaSprites } from './hordas-sprites.js';
import { buildTormentaSprites } from './tormenta-sprites.js';
import { buildVacioSprites } from './vacio-sprites.js';
import { buildCarmesiSprites } from './carmesi-sprites.js';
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
    buildAsedioSprites();
    buildVacioSprites();
    buildCarmesiSprites();
    buildHordaSprites();
  } catch (e) {
    console.error(e);
  }
}
