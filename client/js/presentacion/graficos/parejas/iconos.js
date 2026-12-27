import { OBJETOS_DE_PAREJA } from '../../../dominio/objetos/parejas/parejas.js';
import { pD, pP, pR } from '../pixel.js';
import { ICONOS_CASCO } from './cascos-iconos.js';
import { pintarEmblema } from './emblemas.js';
import { PALETAS } from './paletas.js';

// Forma de cada tipo (16 × 16, sin contorno). Devuelve dónde va el emblema de la familia.
const FORMAS = {
  armadura(g, { luz, principal, sombra }) {
    pR(g, 3, 3, 12, 12, principal);
    pR(g, 11, 3, 12, 12, sombra);
    pR(g, 1, 3, 4, 6, luz);
    pR(g, 11, 3, 14, 6, sombra);
    pR(g, 6, 2, 9, 4, null);
    pR(g, 4, 13, 11, 14, sombra);
    return [5, 6];
  },
  botas(g, { luz, principal, sombra, detalle }) {
    pR(g, 3, 2, 8, 10, principal);
    pR(g, 8, 2, 9, 10, sombra);
    pR(g, 3, 10, 13, 12, principal);
    pR(g, 11, 10, 13, 12, sombra);
    pR(g, 2, 13, 13, 13, '#1a1020');
    pR(g, 3, 1, 9, 2, luz);
    pP(g, 12, 9, detalle);
    return [3, 5];
  },
  capa(g, { luz, principal, sombra, detalle }) {
    for (let y = 3; y <= 14; y++) {
      const w = 3 + Math.floor(y / 4);
      pR(g, 8 - w, y, 7 + w, y, principal);
      pR(g, 6 + w, y, 7 + w, y, sombra);
      pP(g, 8 - w, y, luz);
    }
    pR(g, 4, 2, 11, 3, luz);
    pR(g, 7, 2, 8, 3, detalle);
    return [5, 7];
  },
  cinturon(g, { luz, principal, sombra }) {
    pR(g, 0, 6, 15, 10, principal);
    pR(g, 0, 10, 15, 10, sombra);
    pR(g, 0, 6, 15, 6, luz);
    for (const x of [1, 14]) pP(g, x, 8, sombra);
    pR(g, 4, 4, 11, 12, luz);
    pR(g, 5, 5, 10, 11, sombra);
    return [5, 6];
  },
  guantes(g, { luz, principal, sombra }) {
    for (let x = 4; x <= 10; x += 2) {
      pR(g, x, 1, x + 1, 5, principal);
      pP(g, x, 1, luz);
      pR(g, x + 1, 2, x + 1, 4, sombra);
    }
    pR(g, 4, 5, 11, 11, principal);
    pR(g, 11, 5, 11, 11, sombra);
    pR(g, 2, 6, 3, 9, principal);
    pR(g, 4, 12, 11, 14, sombra);
    pR(g, 4, 12, 11, 12, luz);
    return [5, 6];
  },
  anillo(g, { luz, principal, sombra }) {
    pD(g, 8, 11, 4, luz, principal);
    pD(g, 8, 11, 2, null);
    pR(g, 6, 11, 10, 11, null);
    pR(g, 5, 0, 11, 6, sombra);
    pR(g, 5, 0, 11, 0, principal);
    return [6, 1];
  },
  amuleto(g, { luz, principal, sombra }) {
    for (let x = 2; x <= 13; x++) pP(g, x, Math.round(4 - Math.abs(x - 7.5) * 0.6), luz);
    pD(g, 7, 10, 5, principal, sombra);
    pR(g, 6, 4, 8, 5, luz);
    return [5, 8];
  },
  mano(g, { luz, principal, sombra }) {
    for (let y = 2; y < 15; y++) {
      const w = y < 9 ? 6 : Math.max(1, 15 - y);
      pR(g, 8 - w, y, 7 + w, y, principal);
      pR(g, 6 + w, y, 7 + w, y, sombra);
      pP(g, 8 - w, y, luz);
    }
    pR(g, 2, 2, 13, 2, luz);
    return [5, 5];
  },
};
// Los iconos de los objetos que hacen pareja con las armas: { id: (g) => dibujo }.
export const ICONOS_DE_PAREJA = Object.fromEntries(
  OBJETOS_DE_PAREJA.map(({ id, tipo, familia }) => [
    id,
    (g) => {
      const paleta = PALETAS[familia];
      if (tipo === 'casco') return ICONOS_CASCO[familia](g, paleta);
      const [x, y] = FORMAS[tipo](g, paleta);
      return pintarEmblema(g, familia, x, y, paleta);
    },
  ]),
);
