import { WORLDS } from './mundos.js';

export const wpOf = (p, w) => {
  const W0 = WORLDS[w];
  return W0.maps ? p.wp?.[W0.id] || W0.maps.map(() => -1) : [];
};
// Glaciar Eco empezó con un solo mapa, que hoy es el último: esa victoria se pasa a su lugar.
export const ganadosDe = (W, guardado) => {
  if (!Array.isArray(guardado)) return [];
  if (W.id === 'glaciar' && guardado.length === 1) return [...W.maps.slice(1).map(() => -1), guardado[0]];
  return guardado;
};
export const worldDone = (p, w) => {
  const b = wpOf(p, w);
  return b.length > 0 && b[b.length - 1] >= 0;
};
export const worldOpen = (p, w) => !WORLDS[w].soon && (w === 0 || WORLDS[w].free || worldDone(p, WORLDS[w].req ?? w - 1));
// Un mapa ya ganado sigue abierto aunque falten los de antes: así queda quien ganó el Santuario cuando era el único.
// En los mundos libres (`free`) todos los mapas están abiertos: no piden nada.
export const mapOpen = (p, w, m) =>
  worldOpen(p, w) && (m === 0 || WORLDS[w].free || wpOf(p, w)[m - 1] >= 0 || wpOf(p, w)[m] >= 0);
// Qué mapa se propone al terminar uno: en un mundo libre, el que sigue ahí mismo si falta ganarlo.
export const proximoMapa = (p, w, m) => (WORLDS[w]?.free && wpOf(p, w)[m + 1] < 0 ? [w, m + 1] : defMap(p));
export function defMap(p) {
  for (let w = 0; w < WORLDS.length; w++) {
    if (!worldOpen(p, w)) continue;
    const b = wpOf(p, w);
    const m = b.findIndex((x) => x < 0);
    if (m >= 0) return [w, m];
  }
  return [0, 0];
}
