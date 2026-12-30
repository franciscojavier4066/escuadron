import { KITS } from '../../heroes/kits/index.js';
import { CURM } from '../../mundos/mapa.js';
import { heal } from '../dano.js';
import { ht } from '../estado.js';
import { avisarSuceso } from './avisar.js';
import { crearLance } from './lance.js';
import { zonas } from './zonas.js';

// Lo que las habilidades le quitan a un golpe antes de que llegue a la vida.
const enDomo = (z, Q) => z.domo > 0 && z.t > 0 && (!CURM.pvp || z.P === Q) && Math.hypot(z.x - Q.x, z.y - Q.y) < z.radio;
// Ciudadela: el domo se lleva el daño hasta que se le acaba la reserva.
export function absorberEnDomo(Q, dano) {
  for (const z of zonas()) {
    if (!(dano > 0)) break;
    if (!enDomo(z, Q)) continue;
    const u = Math.min(z.domo, dano);
    z.domo -= u;
    dano -= u;
    if (z.domo <= 0) {
      z.t = 0;
      z.alRomper(z);
    }
  }
  return dano;
}
// Corteza viva: bloquea un golpe fuerte; los rasguños no la gastan.
export function bloquearConCorteza(Q, dano, vidaMaxima) {
  if (!(Q.bf.cort > 0)) return false;
  const c = crearLance({ P: Q, k: 'w', a: 0, x: Q.x, y: Q.y });
  if (dano < vidaMaxima * c.kit.minimo) return false;
  Q.bf.cort = 0;
  ht(Q.x, Q.y - 44, 0, 58);
  avisarSuceso(Q, 'w', Q.x, Q.y);
  c.danar(c.enCirculo(Q.x, Q.y, c.kit.radio));
  return true;
}
// Velo de sangre: parte de la vida perdida vuelve como escudo.
export function devolverConVelo(Q, perdio) {
  if (!(Q.bf.velo > 0) || !(perdio > 0)) return;
  const { parte, escudo } = KITS[Q.rl].w;
  Q.tsh = (Q.tsh || 0) + Math.round(perdio * parte);
  Q.bf.tsh = Math.max(Q.bf.tsh || 0, escudo);
}
// Vínculo vital: parte de lo que cura a uno también le llega al otro.
let repartiendo = false;
export function repartirVinculo(Q, cura, avisa) {
  if (repartiendo || !(Q.bf.vinc > 0)) return;
  const { con, parte, corta } = Q.vinc;
  if (!(con.bf.vinc > 0) || con.dead || con.left || Math.hypot(con.x - Q.x, con.y - Q.y) > corta) return;
  repartiendo = true;
  try {
    heal(con, cura * parte, avisa);
  } finally {
    repartiendo = false;
  }
}
