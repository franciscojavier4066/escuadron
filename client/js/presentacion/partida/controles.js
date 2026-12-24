import { prof } from '../../datos/perfil-repositorio.js';
import { myPeer } from '../../datos/sala.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { G, L, PV, mvList } from './estado.js';

export const kbMode = () => prof && prof.ctl === 'teclado';
export const KEYS = new Set();
export function kbPt(rr) {
  let best = null,
    bd = rr || 750;
  for (const v of mvList()) {
    if (v.t === 'P') continue;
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
    if (v.t === 'P') continue;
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
