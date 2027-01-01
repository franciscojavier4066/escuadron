import { rnd } from '../../comun/util.js';
import { BOMBAS } from '../../mundos/sorpresas.js';
import { ponerCerca } from '../enjambre.js';
import { objetivoDe } from '../objetivo.js';
import { svEvt } from '../pasivas.js';
import { avanzar } from '../saltos.js';
import { herirCerca } from './herir.js';

// Aparecen todas a la vez, en un aro alrededor del héroe.
export function salenBombas(h, P, n) {
  const a = rnd(0, 6.283);
  for (let i = 0; i < n; i++) ponerCerca(h, BOMBAS.t, P, a + (i / n) * 6.283, rnd(...BOMBAS.lejos));
  if (n > 0) svEvt('ns', P.x, P.y, n);
}
function explotar(h, m, live) {
  m.hp = 0;
  svEvt('nb', m.x, m.y);
  herirCerca(m, live, BOMBAS.radio, BOMBAS.dano[h.df | 0]);
}
// Corre derecho a su héroe y explota al tocarlo. Si la derriban antes, no explota; aturdida, se detiene.
export function turnoBomba(h, m, live, dt) {
  m.mecha = (m.mecha ?? BOMBAS.mecha) - dt;
  if (m.mecha <= 0) return explotar(h, m, live);
  if (m.stun > 0) return;
  const T = objetivoDe(m, live);
  if (!T) return;
  if (Math.hypot(T.x - m.x, T.y - m.y) < m.r + BOMBAS.contacto) explotar(h, m, live);
  else avanzar(h, m, T.x, T.y, m.sp * (m.slow > 0 ? 0.5 : 1), dt);
}
