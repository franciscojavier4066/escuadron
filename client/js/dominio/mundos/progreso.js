import { WORLDS } from './mundos.js';

export const wpOf = (p, w) => {
  const W0 = WORLDS[w];
  return W0.maps ? p.wp?.[W0.id] || W0.maps.map(() => -1) : [];
};
export const worldDone = (p, w) => {
  const b = wpOf(p, w);
  return b.length > 0 && b[b.length - 1] >= 0;
};
export const worldOpen = (p, w) => !WORLDS[w].soon && (w === 0 || WORLDS[w].free || worldDone(p, WORLDS[w].req ?? w - 1));
export const mapOpen = (p, w, m) => worldOpen(p, w) && (m === 0 || wpOf(p, w)[m - 1] >= 0);
export function defMap(p) {
  for (let w = 0; w < WORLDS.length; w++) {
    if (!worldOpen(p, w)) continue;
    const b = wpOf(p, w);
    const m = b.findIndex((x) => x < 0);
    if (m >= 0) return [w, m];
  }
  return [0, 0];
}
