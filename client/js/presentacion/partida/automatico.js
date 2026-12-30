import { prof } from '../../datos/perfil-repositorio.js';
import { me, myPeer } from '../../datos/sala.js';
import { blancoAutomatico } from '../../dominio/heroes/basico.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { alcanceVisible } from '../../dominio/partida/efectos-objetos.js';
import { sinCursor } from './controles.js';
import { G, L, MV, PV, camX, camY, idx, mouse } from './estado.js';
import { H2, W } from './lienzo.js';

export const autoActivo = () => !!prof.auto;

const RADIO_HEROE = 20;
const RENACIDO = 32; // recién revivido: no recibe daño
const APUNTANDO = 1500; // ms que cuenta como apuntar después de mover el cursor
const enPantalla = (v) => v.x > camX && v.x < camX + W && v.y > camY && v.y < camY + H2;
function enemigos() {
  const lista = [...MV]
    .filter(([, v]) => v.hp > 0)
    .map(([id, v]) => ({ id, x: v.x, y: v.y, t: v.t, r: MON[v.t].r, inv: !!v.fl }));
  if (CURM.pvp)
    G.ps.forEach((peer, i) => {
      const v = PV.get(peer);
      if (v && peer !== myPeer && !G.pl[i][6])
        lista.push({ id: -1 - i, x: v.x, y: v.y, t: '', r: RADIO_HEROE, inv: !!(G.pl[i][14] & RENACIDO) });
    });
  return lista.filter(enPantalla);
}
// Hacia dónde apunta el jugador: a distancia y con ratón, el cursor si lo acaba de mover; si no, hacia donde camina.
// Si mantiene el ataque (clic izquierdo o Espacio), siempre cuenta: el cursor, o hacia donde mira con teclado.
function rumbo() {
  const cursor = () => Math.atan2(mouse.y + camY - L.y, mouse.x + camX - L.x);
  if (L.atk) return sinCursor() ? (L.face ?? -Math.PI / 2) : cursor();
  if (!sinCursor() && !ROLES[me.rl].melee) return performance.now() - mouse.t < APUNTANDO ? cursor() : null;
  return L.mv ? Math.atan2(L.ty - L.y, L.tx - L.x) : null;
}
// A quién le pega solo el héroe en este momento, o null.
export function blancoAuto() {
  if (!autoActivo() || L.jt > 0) return null;
  const mas = alcanceVisible((G.eo || [])[idx]);
  return blancoAutomatico({ rl: me.rl, x: L.x, y: L.y, rumbo: rumbo(), aMano: L.atk, mas }, enemigos());
}
