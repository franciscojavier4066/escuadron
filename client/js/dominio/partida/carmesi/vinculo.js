import { MON } from '../../mundos/monstruos.js';
import { svEvt } from '../pasivas.js';

// Avisa cuando un gólem une a los enemigos cercanos y cuando el equipo rompe ese vínculo. Lo que hace está en robo.js.
const DESDE = 560,
  ENTRE_AVISOS = 12;

export function pasoVinculo(h, live) {
  h.golems = h.golems || [];
  for (const m of h.mons)
    if (MON[m.t].vinculo && m.hp > 0 && !m.visto && live.some((P) => Math.hypot(P.x - m.x, P.y - m.y) < DESDE)) {
      m.visto = 1;
      h.golems.push(m);
      if (h.golemT > h.t) continue;
      h.golemT = h.t + ENTRE_AVISOS;
      svEvt('cg', m.x, m.y);
    }
  for (const m of h.golems) if (m.hp <= 0) svEvt('cx', m.x, m.y);
  h.golems = h.golems.filter((m) => m.hp > 0);
}
