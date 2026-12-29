import { porPuntos } from './puntos.js';

// energía: [base, por nivel, regeneración/s, regeneración por nivel]; c = costo; h = vida que cuesta (fracción de vida máxima, solo tanque)
export const ENER = {
  luchador: { e: [180, 12, 5, 0.25], c: { q: 30, w: 45, e: 35, r: 90 } },
  tanque: { e: [150, 8, 4, 0.2], c: { q: 25, w: 30, e: 30, r: 60 }, h: { q: 0.03, w: 0.02, e: 0.02, r: 0.05 } },
  soporte: { e: [260, 16, 6, 0.3], c: { q: 50, w: 45, e: 55, r: 120 } },
  tirador: { e: [200, 12, 5, 0.25], c: { q: 30, w: 40, e: 45, r: 100 } },
  mago: { e: [240, 15, 6, 0.3], c: { q: 40, w: 45, e: 50, r: 110 } },
  voltra: { e: [220, 14, 6, 0.3], c: { q: 35, w: 45, e: 40, r: 110 } },
  kael: { e: [0, 0, 0, 0], c: { q: 0, w: 0, e: 0, r: 0 }, h: { q: 0.06, w: 0.05, e: 0.06, r: 0.1 } },
  gorrak: { e: [150, 8, 4, 0.2], c: { q: 25, w: 30, e: 35, r: 70 }, h: { q: 0.03, w: 0.02, e: 0.02, r: 0.05 } },
  tempo: { e: [260, 16, 6, 0.3], c: { q: 40, w: 45, e: 50, r: 110 } },
  sable: { e: [200, 12, 5, 0.25], c: { q: 35, w: 40, e: 40, r: 110 } },
};
// Parte de la regeneración de arriba que se aplica. Magos y soportes viven de sus habilidades: la reciben completa.
const REGENERACION = 0.6,
  REGENERACION_COMPLETA = ['mago', 'voltra', 'soporte', 'tempo'];
for (const [id, E] of Object.entries(ENER)) {
  const parte = REGENERACION_COMPLETA.includes(id) ? 1 : REGENERACION;
  for (const k in E.c) E.c[k] = Math.round((E.c[k] * 1.4) / 5) * 5;
  E.e[2] = +(E.e[2] * parte).toFixed(2);
  E.e[3] = +(E.e[3] * parte).toFixed(3);
}
for (const [id, E] of Object.entries(ENER))
  if (E.h) {
    const f = id === 'kael' ? 1.5 : 1.7;
    for (const k in E.h) E.h[k] = Math.round(E.h[k] * f * 200) / 200;
  }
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
