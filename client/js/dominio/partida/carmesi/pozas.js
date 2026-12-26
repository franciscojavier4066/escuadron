import { CURM } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { pozaEn } from '../../mundos/terreno/pozas.js';
import { addFire, frenar } from '../estados-alterados.js';
import { vuela } from '../saltos.js';
import { curarMonstruo, marcar } from './robo.js';

// Pozas del Foso: el azufre quema y frena a los héroes; la sangre los marca y cura a los enemigos que la pisan.
export const POZA = { cada: 0.6, cura: 0.025, curaJefe: 0.003, marca: 3 }; // cura: parte de su vida por segundo

export function pasoPozas(h, live, dt) {
  if (!CURM.pozas) return;
  for (const P of live) {
    if (P.dead || P.j || P.bd || P.bf.inv > 0) continue;
    const c = pozaEn(h.mid, P.x, P.y);
    if (!c) continue;
    if (c.sangre) marcar(P, POZA.marca);
    else {
      frenar(P, 0.3, 'charco');
      addFire(P);
    }
  }
  h.pozT = (h.pozT || 0) - dt;
  if (h.pozT > 0) return;
  h.pozT = POZA.cada;
  for (const m of h.mons) {
    const D = MON[m.t];
    if (m.hp <= 0 || m.hp >= m.mh || m.plant || D.stat || vuela(m) || !pozaEn(h.mid, m.x, m.y)?.sangre) continue;
    curarMonstruo(m, m.mh * (D.boss ? POZA.curaJefe : POZA.cura) * POZA.cada);
  }
}
