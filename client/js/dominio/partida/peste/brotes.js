import { MON } from '../../mundos/monstruos.js';
import { svEvt } from '../pasivas.js';
import { ponerFijo } from '../terreno/estructuras.js';

// Brotes de raíz: nacen con cada grupo y curan a los monstruos cercanos hasta que alguien los rompe.
export const BROTE = { radio: 260, cada: 1.2, cura: 0.03, curaJefe: 0.008 };

export function brotar(h, x, y) {
  const m = ponerFijo(h, 'Po', x, y);
  if (m) m.brota = BROTE.cada;
  return m;
}
export function pasoBrotes(h, live, dt) {
  for (const b of h.mons) {
    if (b.t !== 'Po' || b.hp <= 0) continue;
    b.brota = (b.brota ?? BROTE.cada) - dt;
    if (b.brota > 0) continue;
    b.brota = BROTE.cada;
    let curo = 0;
    for (const m of h.mons) {
      if (m === b || m.hp <= 0 || m.hp >= m.mh || m.plant || MON[m.t].stat) continue;
      if (Math.hypot(m.x - b.x, m.y - b.y) > BROTE.radio) continue;
      m.hp = Math.min(m.mh, m.hp + m.mh * (MON[m.t].boss ? BROTE.curaJefe : BROTE.cura));
      curo++;
    }
    if (curo) svEvt('qb', b.x, b.y, curo, 0);
  }
}
