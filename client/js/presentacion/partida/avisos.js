import { prof } from '../../datos/perfil-repositorio.js';
import { me } from '../../datos/sala.js';
import { efectividadDe } from '../../dominio/perfil/efectividad.js';
import { desgasteDe } from '../../dominio/partida/leer-resumen.js';
import { ITEM, rolOk } from '../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../dominio/objetos/equipo.js';
import { ACH, achVal } from '../../dominio/perfil/logros.js';
import { toast } from '../comun/toast.js';
import { G, L, PART } from './estado.js';
import { sfx } from '../sonido/efectos.js';

export function itemLive(st) {
  if (!L || !st) return;
  const lv = +st[2] || 1;
  if (L.ilv == null) {
    L.ilv = lv;
    return;
  }
  if (lv <= L.ilv) return;
  const p = L.ilv;
  L.ilv = lv;
  const on = (me.lo || [])
    .map((id) => ITEM[id])
    .filter((B) => B && B.lv > p && B.lv <= lv && rolOk(B.rol, me.rl) && efectividadDe(prof, B.id, desgasteDe(st)) > 0);
  if (!on.length) return;
  const nm = on.map((B) => {
    const u = (prof.up || {})[B.id] | 0;
    return `${B.n}${u ? ' +' + u : ''} (${kindTxt(B.id).toLowerCase()})`;
  });
  setTimeout(() => {
    if (!G || G.st !== 'play') return;
    toast(
      `⚔ Nivel ${lv}: ${nm.length > 1 ? 'se activaron ' + nm.slice(0, -1).join(', ') + ' y ' + nm[nm.length - 1] : 'se activó ' + nm[0]}`,
      3.5,
    );
    sfx('ab');
  }, 1000);
  if (typeof PART !== 'undefined')
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * 6.283;
      PART.push({ x: L.x, y: L.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, t: 0.6, m: 0.6, c: '#fbbf24', s: 5, g: 0 });
    }
}
export function achLive(st) {
  if (!L || !st || G.tu) return;
  L.achA = L.achA || new Set();
  const nw = ACH.filter((a) => !prof.ach[a.id] && !L.achA.has(a.id) && a.c !== 'w' && achVal(a, prof, st) >= a.n);
  if (!nw.length) return;
  nw.forEach((a) => L.achA.add(a.id));
  toast(
    `🏆 ¡Logro desbloqueado! ${nw.map((a) => a.t + ' (+' + a.g + ' oro)').join(' · ')}. El oro llega al terminar la misión`,
    4,
  );
  sfx('lvl');
}
