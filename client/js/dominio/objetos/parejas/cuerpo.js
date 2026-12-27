import { PESO } from '../peso.js';
import { TENACIDAD } from '../tenacidad.js';

// Lo que cubre el cuerpo: [familia, nombre, nivel, estadísticas]. Cascos, armaduras y escudos pesan; las capas dan tenacidad.
const pesa = (s) => ({ ...s, ms: PESO[0] }),
  resiste = (s) => ({ ...s, ten: TENACIDAD[0] });

export const CASCOS = [
  ['plasma', 'Casco de plasma', 5, pesa({ ar: 15, atk: 5 })],
  ['chispa', 'Diadema de chispa', 5, pesa({ ap: 12, mr: 12 })],
  ['penumbra', 'Capucha de penumbra', 5, pesa({ mr: 16, apen: 5 })],
  ['rompecorazas', 'Yelmo rompecorazas', 7, pesa({ ar: 20, apen: 6 })],
  ['serrada', 'Casco serrado', 12, pesa({ ar: 26, atk: 8 })],
  ['vacio', 'Máscara del vacío', 13, pesa({ ap: 20, mr: 18 })],
  ['asedio', 'Yelmo de asedio', 13, pesa({ ar: 28, mr: 18, hp: 100 })],
  ['verdugo', 'Capucha del verdugo', 15, pesa({ ar: 16, hp: 180, atk: 12 })],
];
export const ARMADURAS = [
  ['chispa', 'Túnica de chispa', 5, pesa({ hp: 120, ap: 8 })],
  ['penumbra', 'Cuero de penumbra', 5, pesa({ ar: 18, as: 0.04 })],
  ['serrada', 'Coraza serrada', 12, pesa({ ar: 38, atk: 6 })],
  ['vacio', 'Toga del vacío', 13, pesa({ mr: 28, hp: 80, ap: 14 })],
  ['archimago', 'Toga del archimago', 15, pesa({ hp: 240, ap: 20 })],
  ['verdugo', 'Peto del verdugo', 15, pesa({ ar: 36, hp: 160, ls: 0.03 })],
  ['eclipse', 'Armadura del eclipse', 18, pesa({ ar: 42, hp: 240, dmg: 0.04 })],
];
export const CAPAS = [
  ['plasma', 'Capa de plasma', 5, resiste({ mr: 18, atk: 4 })],
  ['chispa', 'Capa de chispa', 5, resiste({ mr: 18, ap: 8 })],
  ['rompecorazas', 'Piel del rompecorazas', 7, resiste({ mr: 20, hp: 100 })],
  ['serrada', 'Capa desgarrada', 12, resiste({ mr: 30, ls: 0.03 })],
  ['asedio', 'Capa de asedio', 13, resiste({ mr: 34, hp: 150 })],
  ['archimago', 'Manto del archimago', 15, resiste({ mr: 35, ap: 16 })],
  ['verdugo', 'Manto del verdugo', 15, resiste({ mr: 32, hp: 140, atk: 6 })],
  ['eclipse', 'Manto del eclipse', 18, resiste({ mr: 46, hp: 120, as: 0.06 })],
];
export const ESCUDOS = [
  ['penumbra', 'Rodela de penumbra', 5, pesa({ sh: 70, mr: 10 })],
  ['rompecorazas', 'Escudo rompecorazas', 7, pesa({ sh: 90, ar: 14 })],
  ['serrada', 'Escudo serrado', 12, pesa({ sh: 150, ar: 12, atk: 5 })],
  ['asedio', 'Pavés de asedio', 13, pesa({ sh: 190, ar: 24 })],
  ['verdugo', 'Escudo del verdugo', 15, pesa({ sh: 210, hp: 160, ar: 15 })],
];
