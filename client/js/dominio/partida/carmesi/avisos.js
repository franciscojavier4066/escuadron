import { MON } from '../../mundos/monstruos.js';
import { ROBO } from '../../mundos/robo.js';
import { svEvt } from '../pasivas.js';

// Lo que se anuncia del robo de vida. Se junta un momento antes de avisar: golpe por golpe llenaría la pantalla y la red.
const POR_AVISO = 2; // cuántos salen a la vez; los demás esperan al siguiente
const TIPOS = Object.keys(MON);
const sumar = (lista, clave, nuevo, suma) => {
  lista[clave] = lista[clave] ? { ...lista[clave], x: nuevo.x, y: nuevo.y, ...suma(lista[clave]) } : nuevo;
};

export function anotarRobo(h, m, Q, vida) {
  if (!(vida > 0)) return;
  const i = h.pl.indexOf(Q);
  h.robos = h.robos || {};
  sumar(h.robos, m.t + i, { x: m.x, y: m.y, t: m.t, i, vida }, (r) => ({ vida: r.vida + vida }));
}
export function anotarEspinas(h, m, Q, reflejo, freno) {
  const i = h.pl.indexOf(Q);
  h.espinas = h.espinas || {};
  sumar(h.espinas, i, { x: m.x, y: m.y, i, reflejo, freno }, (e) => ({
    reflejo: e.reflejo + reflejo,
    freno: Math.max(e.freno, freno),
  }));
}
const sacar = (lista, vale) => {
  const van = Object.keys(lista || {})
    .filter((k) => vale(lista[k]) >= 0.5)
    .sort((a, b) => vale(lista[b]) - vale(lista[a]))
    .slice(0, POR_AVISO);
  return van.map((k) => {
    const v = lista[k];
    delete lista[k];
    return v;
  });
};
// Eventos: 'cr' (robo): jugador + 10 × tipo, vida · 'cb' (espinas): jugador + 10 × % bloqueado, reflejado.
export function pasoAvisosRobo(h, dt) {
  h.avr = (h.avr ?? ROBO.aviso) - dt;
  if (h.avr > 0) return;
  h.avr = ROBO.aviso;
  for (const r of sacar(h.robos, (r) => r.vida)) svEvt('cr', r.x, r.y, r.i + 10 * TIPOS.indexOf(r.t), r.vida);
  for (const e of sacar(h.espinas, (e) => e.reflejo + e.freno * 100))
    svEvt('cb', e.x, e.y, e.i + 10 * Math.round(e.freno * 100), e.reflejo);
}
export const leerRobo = (a, b) => ({ jugador: a % 10, tipo: TIPOS[Math.floor(a / 10)], vida: b });
export const leerEspinas = (a, b) => ({ jugador: a % 10, bloqueo: Math.floor(a / 10), reflejo: b });
