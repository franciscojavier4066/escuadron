import { prof } from '../../datos/perfil-repositorio.js';
import { me, myPeer } from '../../datos/sala.js';
import { blancoAutomatico } from '../../dominio/heroes/basico.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { alcanceVisible } from '../../dominio/partida/efectos-objetos.js';
import { kbMode } from './controles.js';
import { G, L, PV, camX, camY, idx, mouse, mvList } from './estado.js';
import { H2, W } from './lienzo.js';

export const autoActivo = () => !!prof.auto;

const RADIO_HEROE = 20;
const RENACIDO = 32; // recién revivido: no recibe daño
const APUNTANDO = 1500; // ms que cuenta como apuntar después de mover el cursor
const enPantalla = (v) => v.x > camX && v.x < camX + W && v.y > camY && v.y < camY + H2;
function enemigos() {
  const lista = mvList().map((v) => ({ x: v.x, y: v.y, t: v.t, r: MON[v.t].r, inv: !!v.fl }));
  if (CURM.pvp)
    G.ps.forEach((peer, i) => {
      const v = PV.get(peer);
      if (v && peer !== myPeer && !G.pl[i][6])
        lista.push({ x: v.x, y: v.y, t: '', r: RADIO_HEROE, inv: !!(G.pl[i][14] & RENACIDO) });
    });
  return lista.filter(enPantalla);
}
// Hacia dónde apunta el jugador: a distancia y con ratón, el cursor si lo acaba de mover; si no, hacia donde camina.
function rumbo() {
  if (!kbMode() && !ROLES[me.rl].melee)
    return performance.now() - mouse.t < APUNTANDO ? Math.atan2(mouse.y + camY - L.y, mouse.x + camX - L.x) : null;
  return L.mv ? Math.atan2(L.ty - L.y, L.tx - L.x) : null;
}
// A quién le pega solo el héroe en este momento, o null.
export function blancoAuto() {
  if (!autoActivo() || L.jt > 0) return null;
  const destino = L.mv ? { x: L.tx, y: L.ty } : null,
    mas = alcanceVisible((G.eo || [])[idx]);
  return blancoAutomatico({ rl: me.rl, x: L.x, y: L.y, destino, rumbo: rumbo(), mas }, enemigos());
}
