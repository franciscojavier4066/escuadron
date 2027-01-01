import { MASCOTAS, PROB_HUEVO, lugarDeMascota, probAstucia } from '../../mascotas/catalogo.js';
import { ALIMENTO, lugaresDeAlimento } from '../../mundos/alimento.js';
import { CURM } from '../../mundos/mapa.js';
import { WORLDS } from '../../mundos/mundos.js';
import { ht } from '../estado.js';
import { svEvt } from '../pasivas.js';

// Lo que cada jugador junta en la misión para sus mascotas: `P.paraMascotas` = { huevo, gemas, alimento }.
// `huevo` es su lugar en MASCOTAS más 1; 0 si no le salió.
const loDe = (P) => (P.paraMascotas = P.paraMascotas || { huevo: 0, gemas: 0, alimento: 0 });

// Al vencer al jefe final del mapa (y al jefe mayor de una guarida). Cada jugador prueba suerte por su cuenta.
export function botinDeMascotas(h) {
  const { id, maps } = WORLDS[CURM.w],
    delJefe = !CURM.guarida && CURM.m === maps.length - 1,
    i = lugarDeMascota(id),
    df = h.df | 0;
  for (const P of h.pl) {
    if (P.left) continue;
    if (Math.random() < probAstucia(df, P.masObjetos ?? P.lo.length)) {
      loDe(P).gemas++;
      ht(P.x, P.y - 120, 1, 56);
    }
    if (!delJefe || i < 0 || Math.random() >= PROB_HUEVO[df]) continue;
    loDe(P).huevo = i + 1;
    svEvt('ah', P.x, P.y, h.pl.indexOf(P), i);
  }
}

// El alimento del mapa: `h.alimento` = [{ x, y }], solo lo que falta por recoger.
export function ponerAlimento(h) {
  h.alimento = [];
  if (CURM.pvp) return;
  const ocupados = [...h.ch, ...(h.semillas || []), ...(h.plantas || []), ...(h.reliquia ? [h.reliquia] : [])];
  h.alimento = lugaresDeAlimento(h.mid, ocupados);
}
export function pasoAlimento(h, live) {
  if (!h.alimento?.length) return;
  h.alimento = h.alimento.filter((l) => {
    const quien = live.find((P) => !P.dead && !P.bd && Math.hypot(P.x - l.x, P.y - l.y) < ALIMENTO.recoger);
    if (!quien) return true;
    for (const P of h.pl) if (!P.left) loDe(P).alimento++;
    svEvt('ac', l.x, l.y, h.pl.indexOf(quien));
    return false;
  });
}

// Lo que viaja. Del jugador: [huevo, gemas, alimento], o 0 si no juntó nada. Del mapa: [[x, y]…].
export const infoParaMascotas = (P) =>
  P.paraMascotas ? [P.paraMascotas.huevo, P.paraMascotas.gemas, P.paraMascotas.alimento] : 0;
export const infoAlimento = (h) => (h.alimento || []).map((l) => [l.x, l.y]);
export const alimentoDe = (g) => (Array.isArray(g?.al) ? g.al : []).map(([x, y]) => ({ x, y }));
const entero = (v, max) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
export function leerParaMascotas(st) {
  const v = Array.isArray(st?.[41]) ? st[41] : [];
  return { huevo: MASCOTAS[entero(v[0], MASCOTAS.length) - 1] || null, gemas: entero(v[1], 20), alimento: entero(v[2], 10) };
}
