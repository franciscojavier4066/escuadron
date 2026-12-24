import { CLS } from '../heroes/heroes.js';
import { normRu } from './runas.js';

// Runas que mejor acompañan a cada rol: rama, una runa por fila y 2 bonos.
const POR_ROL = {
  luchador: { b: 0, s: [0, 0, 0, 0], f: ['ata', 'vida'] },
  tanque: { b: 1, s: [0, 0, 0, 1], f: ['vida', 'vida'] },
  soporte: { b: 3, s: [0, 0, 1, 1], f: ['vel', 'vida'] },
  tirador: { b: 0, s: [1, 0, 0, 1], f: ['fza', 'ata'] },
  mago: { b: 2, s: [1, 0, 0, 1], f: ['fza', 'vida'] },
};
export const runasRecomendadas = (heroe) => normRu(POR_ROL[CLS(heroe)]);
export const mismasRunas = (a, b) => JSON.stringify(normRu(a)) === JSON.stringify(normRu(b));
