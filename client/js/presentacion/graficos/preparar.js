import { buildGlaciarSprites } from './glaciar-sprites.js';
import { buildMeteoSprites } from './meteoritos-sprites.js';
import { buildPesteSprites } from './peste-sprites.js';
import { buildAsedioSprites } from './asedio-sprites.js';
import { buildHordaSprites } from './hordas-sprites.js';
import { buildTormentaSprites } from './tormenta-sprites.js';
import { buildVacioSprites } from './vacio-sprites.js';
import { buildCarmesiSprites } from './carmesi-sprites.js';
import { buildGuaridaSprites } from './guaridas-sprites.js';
import { buildSorpresaSprites } from './sorpresas-sprites.js';
import { buildFrancoSprites } from './francos-sprites.js';
import { buildMonSprites } from './monstruos-sprites.js';

// Dibuja una sola vez los sprites de monstruos y meteoritos. Los de héroes dependen de su equipo (heroes-sprites.js).
export function prepararSprites() {
  try {
    buildMonSprites();
    buildMeteoSprites();
    buildGlaciarSprites();
    buildPesteSprites();
    buildTormentaSprites();
    buildAsedioSprites();
    buildVacioSprites();
    buildCarmesiSprites();
    buildGuaridaSprites();
    buildHordaSprites();
    buildSorpresaSprites();
    buildFrancoSprites();
  } catch (e) {
    console.error(e);
  }
}
