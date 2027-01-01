import { prof } from '../../datos/perfil-repositorio.js';
import { myPeer } from '../../datos/sala.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { modoDe } from '../../dominio/perfil/controles.js';
import { tactil } from '../comun/tactil.js';
import { G, L, PV, mvList } from './estado.js';

export const kbMode = () => prof && modoDe(prof) === 'teclado';
// Sin cursor (flechas o dedo) todo apunta al enemigo más cercano y el destello va hacia donde camina.
export const sinCursor = () => tactil() || kbMode();
export const KEYS = new Set();
export const PALANCA = { rumbo: null }; // { x, y } de largo 1 mientras el dedo la mueve
const eje = (mas, menos) => (KEYS.has(mas) ? 1 : 0) - (KEYS.has(menos) ? 1 : 0);
// Hacia dónde camina con la palanca o las flechas, o null.
export function direccion() {
  if (PALANCA.rumbo) return PALANCA.rumbo;
  if (!kbMode()) return null;
  const x = eje('ArrowRight', 'ArrowLeft'),
    y = eje('ArrowDown', 'ArrowUp'),
    d = Math.hypot(x, y);
  return d ? { x: x / d, y: y / d } : null;
}
export function kbPt(rr) {
  let best = null,
    bd = rr || 750;
  for (const v of mvList()) {
    const d = Math.hypot(v.x - L.x, v.y - L.y);
    if (d < bd) {
      bd = d;
      best = v;
    }
  }
  if (CURM.pvp && G)
    G.ps.forEach((peer, i) => {
      if (peer === myPeer || G.pl[i][6]) return;
      const v = PV.get(peer);
      if (!v) return;
      const d = Math.hypot(v.x - L.x, v.y - L.y);
      if (d < bd) {
        bd = d;
        best = v;
      }
    });
  const f = L.face ?? -Math.PI / 2;
  return best ? { x: best.x, y: best.y } : { x: L.x + Math.cos(f) * 220, y: L.y + Math.sin(f) * 220 };
}
export function kbAim() {
  let best = null,
    bd = 650;
  for (const v of mvList()) {
    const d = Math.hypot(v.x - L.x, v.y - L.y);
    if (d < bd) {
      bd = d;
      best = v;
    }
  }
  if (CURM.pvp && G)
    G.ps.forEach((peer, i) => {
      if (peer === myPeer || G.pl[i][6]) return;
      const v = PV.get(peer);
      if (!v) return;
      const d = Math.hypot(v.x - L.x, v.y - L.y);
      if (d < bd) {
        bd = d;
        best = v;
      }
    });
  return best ? Math.atan2(best.y - L.y, best.x - L.x) : (L.face ?? -Math.PI / 2);
}
