import { prof } from '../../datos/perfil-repositorio.js';
import { me, myPeer } from '../../datos/sala.js';
import { blancoAutomatico } from '../../dominio/heroes/basico.js';
import { alcanceVisible } from '../../dominio/partida/efectos-objetos.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { G, L, PV, camX, camY, idx, mvList } from './estado.js';
import { H2, W } from './lienzo.js';

export const autoActivo = () => !!prof.auto;

const RADIO_HEROE = 20;
const enPantalla = (v) => v.x > camX && v.x < camX + W && v.y > camY && v.y < camY + H2;
function enemigos() {
  const lista = mvList().map((v) => ({ x: v.x, y: v.y, t: v.t, r: MON[v.t].r }));
  if (CURM.pvp)
    G.ps.forEach((peer, i) => {
      const v = PV.get(peer);
      if (v && peer !== myPeer && !G.pl[i][6]) lista.push({ x: v.x, y: v.y, t: '', r: RADIO_HEROE });
    });
  return lista.filter(enPantalla);
}
// A quién le pega solo el héroe en este momento, o null.
export function blancoAuto() {
  if (!autoActivo() || L.jt > 0) return null;
  const mas = alcanceVisible((G.eo || [])[idx]);
  return blancoAutomatico({ rl: me.rl, x: L.x, y: L.y, destino: L.mv ? { x: L.tx, y: L.ty } : null, mas }, enemigos());
}
