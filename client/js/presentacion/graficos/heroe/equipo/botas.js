import { dePareja } from '../../parejas/paletas.js';
import { pP, pR } from '../../pixel.js';
import { pasos } from '../cuerpo.js';

// Colores: [luz, principal, sombra]. `extra` dibuja el detalle de cada bota desde su puntera.
const alas = (c) => (g, x0, x1, y) => {
  pP(g, x0 - 1, y - 2, c);
  pP(g, x0 - 1, y - 3, c);
};
const garra = (c) => (g, x0, x1, y) => pP(g, x1 + 1, y, c);
const chispa = (c) => (g, x0, x1, y) => pP(g, x0 + 1, y - 1, c);

function bota([luz, principal, sombra], extra) {
  return (g, { f, tunica, borde }) => {
    // Con túnica solo asoma la punta y los pies no se levantan.
    const { pies } = pasos(tunica ? {} : f);
    for (const [x0, y, x1] of pies) {
      pR(g, x0, y - (tunica ? 1 : 3), x1, y, principal);
      pR(g, x1, y - (tunica ? 1 : 2), x1, y, sombra);
      pR(g, x0, y, x1 + 1, y, sombra);
      if (!tunica) pR(g, x0, y - 3, x1, y - 3, borde ?? luz);
      else pP(g, x0, y - 1, borde ?? luz);
      if (!tunica || extra.enTunica) extra.dibuja(g, x0, x1, y);
    }
  };
}
export const BOTAS = {
  botas: bota(['#d6d3d1', '#8b6b4a', '#5c4530'], { dibuja: alas('#38bdf8') }),
  botasg: bota(['#f1f5f9', '#94a3b8', '#475569'], { dibuja: chispa('#e2e8f0') }),
  botasm: bota(['#ddd6fe', '#8b5cf6', '#4c1d95'], { dibuja: chispa('#e879f9') }),
  botash: bota(['#5eead4', '#14b8a6', '#0f766e'], { dibuja: chispa('#99f6e4') }),
  botasv: bota(['#d9f99d', '#84cc16', '#4d7c0f'], { dibuja: alas('#fef9c3') }),
  botasa: bota(['#fdba74', '#f97316', '#9a3412'], { dibuja: alas('#fde047') }),
  dbotas: bota(['#fbbf24', '#dc2626', '#7f1d1d'], { dibuja: garra('#fde68a'), enTunica: 1 }),
  hbotas: bota(['#f0f9ff', '#3b82c4', '#1e4e79'], { dibuja: garra('#e0f2fe'), enTunica: 1 }),
  botasesp: bota(['#d9f99d', '#4d7c0f', '#365314'], { dibuja: chispa('#e879f9') }),
  ...dePareja('botas', ({ luz, principal, sombra, detalle }, familia) =>
    bota([luz, principal, sombra], { dibuja: (familia === 'eclipse' ? alas : chispa)(detalle) }),
  ),
};
