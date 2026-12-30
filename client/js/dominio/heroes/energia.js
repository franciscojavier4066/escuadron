import { KITS, TECLAS } from './kits/index.js';
import { porPuntos } from './puntos.js';

// e: [energía base, por nivel, regeneración por segundo, regeneración por nivel]
const ENERGIA = {
  luchador: [180, 12, 5, 0.25],
  tanque: [150, 8, 4, 0.2],
  soporte: [260, 16, 6, 0.3],
  tirador: [200, 12, 5, 0.25],
  mago: [240, 15, 6, 0.3],
  voltra: [220, 14, 6, 0.3],
  kael: [0, 0, 0, 0],
  gorrak: [150, 8, 4, 0.2],
  tempo: [260, 16, 6, 0.3],
  sable: [200, 12, 5, 0.25],
};
// Parte de la regeneración de arriba que se aplica. Magos y soportes viven de sus habilidades: la reciben completa.
const REGENERACION = 0.6,
  REGENERACION_COMPLETA = ['mago', 'voltra', 'soporte', 'tempo'];
const costos = (rl, campo) => Object.fromEntries(TECLAS.map((k) => [k, KITS[rl][k][campo]]));
// c: energía que cuesta cada habilidad; h: parte de la vida máxima que cuesta, solo en quien paga con vida (ver kits/).
export const ENER = Object.fromEntries(
  Object.entries(ENERGIA).map(([rl, [base, nivel, regenera, regeneraNivel]]) => {
    const parte = REGENERACION_COMPLETA.includes(rl) ? 1 : REGENERACION,
      h = costos(rl, 'vida');
    return [
      rl,
      {
        e: [base, nivel, +(regenera * parte).toFixed(2), +(regeneraNivel * parte).toFixed(3)],
        c: costos(rl, 'en'),
        ...(Object.values(h).some(Boolean) && { h }),
      },
    ];
  }),
);
// Energía máxima del jugador en la partida, con sus puntos. Quien no usa energía (Kael) no gana.
export const energiaMaxima = (P) => {
  const base = maxEn(P.rl, P.lvl);
  return base > 0 ? base + porPuntos(P, 'energia') : 0;
};
export const maxEn = (rl, l) => {
  const E = ENER[rl].e;
  return Math.round(E[0] + E[1] * (l - 1));
};
// Energía que recupera por segundo: la de su héroe y nivel, más la parte `extra` de su energía máxima (puntos y objetos).
export const regeneracionDeEnergia = (P, extra) => {
  const [, , base, porNivel] = ENER[P.rl].e;
  return base + porNivel * (P.lvl - 1) + energiaMaxima(P) * extra;
};
export const hpCost = (rl, k, mh) => {
  const h = ENER[rl].h;
  return h ? Math.round(mh * h[k]) : 0;
};
