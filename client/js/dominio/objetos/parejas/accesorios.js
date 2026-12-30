import { REGENERA } from '../regeneracion.js';

// Botas, guantes, cinturones, anillos y amuletos: [familia, nombre, nivel, estadísticas].
// Los cinturones y anillos normales empiezan en nivel 12, como los que ya había (menos el Anillo de maná).
// Cada bota da una velocidad de movimiento distinta (pedido de Francisco).
export const BOTAS = [
  ['asedio', 'Grebas de asedio', 13, { ar: 28, hp: 160, ms: 0.02 }],
  ['archimago', 'Botas del archimago', 15, { ap: 16, cdr: 0.08, ms: 0.11 }],
  ['verdugo', 'Grebas del verdugo', 15, { atk: 10, hp: 140, ms: 0.01 }],
  ['eclipse', 'Botas del eclipse', 18, { as: 0.16, crit: 0.03, ms: 0.13 }],
];
export const GUANTES = [
  ['chispa', 'Guantes de chispa', 5, { ap: 16, cdr: 0.04 }],
  ['penumbra', 'Guantes de penumbra', 5, { apen: 6, as: 0.1 }],
  ['rompecorazas', 'Manoplas rompecorazas', 7, { atk: 6, apen: 8 }],
  ['vacio', 'Guantes del vacío', 13, { ap: 26, mpen: 10 }],
  ['asedio', 'Manoplas de asedio', 13, { ar: 20, hp: 130 }],
  ['archimago', 'Guantes del archimago', 15, { ap: 34, cdr: 0.06 }],
  ['verdugo', 'Guanteletes del verdugo', 15, { atk: 14, crit: 0.1 }],
  ['eclipse', 'Garras del eclipse', 18, { as: 0.22, crit: 0.1 }],
];
export const CINTURONES = [
  ['plasma', 'Cinturón de plasma', 12, { atk: 12, crit: 0.04 }],
  ['penumbra', 'Faja de penumbra', 12, { apen: 8, hp: 100, ms: 0.05 }],
  ['serrada', 'Cinturón serrado', 12, { atk: 10, apen: 6, hp: 100 }],
  ['vacio', 'Cinto del vacío', 13, { mpen: 8, hp: 200 }],
  ['archimago', 'Faja del archimago', 15, { ap: 32, cdr: 0.05 }],
  ['verdugo', 'Cinturón del verdugo', 15, { atk: 16, hp: 220 }],
  ['eclipse', 'Cinto del eclipse', 18, { hp: 280, crit: 0.05, as: 0.05 }],
];
export const ANILLOS = [
  ['plasma', 'Anillo de plasma', 12, { atk: 12, as: 0.06 }],
  ['penumbra', 'Anillo de penumbra', 12, { apen: 10, ls: 0.04 }],
  ['asedio', 'Anillo de asedio', 13, { ar: 20, hp: 150 }],
  ['archimago', 'Anillo del archimago', 15, { ap: 38, cdr: 0.05, ren: REGENERA }],
  ['verdugo', 'Anillo del verdugo', 15, { atk: 20, ls: 0.03 }],
  ['eclipse', 'Anillo del eclipse', 18, { as: 0.1, crit: 0.08, dmg: 0.02 }],
];
export const AMULETOS = [
  ['rompecorazas', 'Colgante rompecorazas', 7, { apen: 10, hp: 80 }],
  ['verdugo', 'Medallón del verdugo', 15, { atk: 12, crit: 0.08, hp: 100 }],
];
