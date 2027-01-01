import { DIF } from '../mundos/dificultad.js';
import { reliquiaDeMundo } from '../mundos/reliquias.js';
import { WORLDS } from '../mundos/mundos.js';
import { leerEncargos } from '../partida/encargos.js';
import { reliquiaRecogida } from '../partida/reliquia.js';
import { BKK } from '../perfil/logros.js';

const MENORES = ['s', 'F']; // subjefes y el Acechador que cierra los mapas sin jefe
const lista = (v) => (Array.isArray(v) ? v : []);

// Lo que hizo un jugador en la partida `g`, leído de lo que ya viaja por la red. `st`: sus datos · `gano`: la partida terminó en victoria.
export function leerHechos(g, st, gano = false) {
  const { cofres, furia } = leerEncargos(g),
    vencidos = (cuales) => BKK.reduce((n, k, i) => n + (cuales(k) ? +lista(st[35])[i] || 0 : 0), 0);
  return {
    enemigos: +st[13] || 0,
    nivel: +st[2] || 1,
    subjefes: vencidos((k) => MENORES.includes(k)),
    jefes: vencidos((k) => !MENORES.includes(k)),
    cofres,
    reliquias: reliquiaRecogida(g) ? 1 : 0,
    cayo: (+lista(st[33])[6] || 0) > 0,
    furia,
    gano: gano || !!g.cat, // a la Catacumba solo se entra después de ganar
  };
}
// Por qué el mapa elegido no sirve para cada cosa; vacío si sirve.
const FALTA_EN_MAPA = {
  subjefes: (m, _, n) => (m.tower || m.vigilia || m.z - 1 < n ? 'este mapa no tiene suficientes subjefes' : ''),
  cofres: (m) => (m.arena ? 'este mapa no tiene suficientes cofres' : ''),
  jefes: (m) => (m.boss && !m.vigilia ? '' : 'elige un mapa con Jefe'),
  reliquias: (_, mundo) => (reliquiaDeMundo(mundo.id) ? '' : `${mundo.n} no esconde ninguna reliquia`),
};
// Por qué no se puede cumplir en ese lugar: { tipo: 'mapa' | 'dificultad', texto }, o null. Como viajan: w mundo, m mapa, df dificultad.
export function impedimento(E, { w, m, df }) {
  const mundo = WORLDS[w],
    mapa = mundo?.maps?.[m],
    [clave, n] = E.meta || [];
  if (!mapa) return null;
  const enMapa = mapa.pvp
    ? 'en Enfrentamiento no hay encargos'
    : FALTA_EN_MAPA[clave]?.(mapa, mundo, n) ||
      (E.sinFuria && (mapa.tower || mapa.vigilia) ? 'este mapa no tiene reloj ni furia final' : '');
  if (enMapa) return { tipo: 'mapa', texto: enMapa };
  if ((df | 0) < (E.df || 0)) return { tipo: 'dificultad', texto: `pide ${DIF[E.df].n}${E.df < DIF.length - 1 ? ' o más' : ''}` };
  return null;
}
// Cómo va: `lleva` de `pide` (0 si no hay nada que contar), `fallo` si en esta partida ya no se puede, y `cumplido`.
export function avanceDe(E, hechos, lugar) {
  const [clave, pide] = E.meta || ['', 0],
    lleva = Math.min(pide, hechos[clave] || 0),
    fallo =
      impedimento(E, lugar)?.texto ||
      (E.sinCaer && hechos.cayo ? 'ya caíste' : '') ||
      (E.sinFuria && hechos.furia ? 'empezó la furia' : '');
  return { lleva, pide, fallo, cumplido: !fallo && lleva >= pide && (!E.gana || hechos.gano) };
}
export const avanceEnPartida = (E, g, st, gano) =>
  avanceDe(E, leerHechos(g, st, gano), { w: g.wd | 0, m: g.mp | 0, df: g.df | 0 });
