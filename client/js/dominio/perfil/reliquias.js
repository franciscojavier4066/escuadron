import { DIF } from '../mundos/dificultad.js';
import { RELIQUIA, RELIQUIAS } from '../mundos/reliquias.js';

// Reliquias descubiertas: en el perfil, `reli` = { mundo: veces que la encontró }. Los perfiles de antes no lo traen.
const MAXIMO = 9999;
const veces = (v) => {
  const n = Math.floor(+v);
  return n > 0 ? Math.min(MAXIMO, n) : 0;
};
export const normReli = (v) => {
  const guardado = v && typeof v === 'object' ? v : {};
  return Object.fromEntries(RELIQUIAS.map(({ mundo }) => [mundo, veces(guardado[mundo])]).filter(([, n]) => n));
};
// La anota en el perfil y dice cuánto oro da al terminar la misión.
export function anotarReliquia(p, reliquia, dificultad) {
  const antes = p.reli?.[reliquia.mundo] || 0,
    premio = antes ? RELIQUIA.oro.repetida : RELIQUIA.oro.nueva;
  p.reli = { ...p.reli, [reliquia.mundo]: Math.min(MAXIMO, antes + 1) };
  return { reliquia, nueva: !antes, oro: Math.round(premio * DIF[dificultad | 0].gold) };
}
export const coleccionReliquias = (p) => RELIQUIAS.map((r) => ({ ...r, veces: p.reli?.[r.mundo] || 0 }));
