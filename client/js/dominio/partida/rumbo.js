import { CURM, WH, ZH, ZN } from '../mundos/mapa.js';
import { zoneInfo } from './grupos.js';

// A dónde tiene que ir el equipo ahora: lo sigue la flecha de la pantalla. Es el mismo lugar para todos, así no se separan.
export const RUMBOS = ['explorar', 'subjefe', 'jefe', 'nave', 'subir', 'semilla', 'fisura'];

const centro = (ps) => ({ x: ps.reduce((a, p) => a + p.x, 0) / ps.length, y: ps.reduce((a, p) => a + p.y, 0) / ps.length });
function masCercano(lista, { x, y }) {
  const d = (p) => Math.hypot(p.x - x, p.y - y);
  return lista.reduce((a, p) => (!a || d(p) < d(a) ? p : a), null);
}
export function rumboDe(h) {
  const vivos = h.pl.filter((P) => !P.left && !P.dead);
  if (h.st !== 'play' || h.tt || CURM.pvp || !vivos.length) return null;
  if (h.ex) return { id: 'nave', x: h.ex.x, y: h.ex.y };
  const z = Math.min(h.gz || 0, ZN - 1),
    desde = centro(vivos),
    jefe = h.mons.find((m) => m.fin && m.hp > 0);
  if (jefe) return { id: 'jefe', x: jefe.x, y: jefe.y };
  if (CURM.arena || CURM.vigilia) return null; // en las arenas los enemigos llegan solos
  if (CURM.tower && z < ZN - 1) return h.tw?.z === z ? null : { id: 'subir', x: desde.x, y: WH - (z + 0.4) * ZH };
  const subjefe = h.mons.find((m) => m.zb === z && m.hp > 0);
  if (subjefe) return { id: 'subjefe', x: subjefe.x, y: subjefe.y };
  const grupos = (h.pk || []).filter((p) => p.z === z && !p.s),
    guardian = grupos.find((p) => p.sub || p.boss),
    [van, hacen] = CURM.tower ? [0, 0] : zoneInfo(h, z);
  if (van >= hacen) return guardian ? { id: guardian.boss ? 'jefe' : 'subjefe', x: guardian.x, y: guardian.y } : null;
  if (h.semillas) return { id: 'semilla', x: h.semillas[z].x, y: h.semillas[z].y };
  const id = CURM.fisuras ? 'fisura' : 'explorar',
    p = masCercano(CURM.fisuras ? (h.fisuras?.[z] || []).filter((m) => m.hp > 0) : grupos.filter((g) => g !== guardian), desde);
  return p && { id, x: p.x, y: p.y };
}
// Lo que ve la pantalla: [índice en RUMBOS, x, y]
export function infoRumbo(h) {
  const r = rumboDe(h);
  return r && [RUMBOS.indexOf(r.id), Math.round(r.x), Math.round(r.y)];
}
