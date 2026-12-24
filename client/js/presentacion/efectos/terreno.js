import { LOSA } from '../../dominio/mundos/terreno/losas.js';
import { oleadasDe } from '../../dominio/mundos/terreno/arena.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { toast } from '../comun/toast.js';
import { FX, L, idx, setShake } from '../partida/estado.js';
import { recibirEmpujon } from '../partida/terreno.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

// Lo que pasa con el terreno del mapa. Todos los jugadores reciben los mismos avisos.
export function eventoTerreno(k, x, y, a, b) {
  const cerca = !L || Math.hypot(L.x - x, L.y - y) < 900;
  if (k === 'xe') {
    if (a !== idx || !L) return;
    recibirEmpujon(x, y, b);
    setShake(0.3);
  } else if (k === 'xl') {
    pxb(x, y, PAL.ice, 26, 240, 0.6, { s: 8 });
    FX.push({ k: 'wave', x, y, r: LOSA.lado * 0.7, t: 0.35, m: 0.35, pal: PAL.ice });
    if (cerca) sfx('hit');
  } else if (k === 'xv') {
    toast(
      CURM.viento.electrico
        ? '⚡ ¡Viento eléctrico! No toques las rocas'
        : CURM.viento.refugios
          ? '❄ ¡Ventisca! Una fogata de cristal te protege del viento'
          : '¡Viento fuerte!',
      2.6,
    );
    sfx('caida');
  } else if (k === 'xo') {
    toast(
      a > oleadasDe(CURM.arena)
        ? `¡${MON[CURM.arena.jefe].n}!`
        : `Oleada ${a} de ${oleadasDe(CURM.arena)} · el círculo se cierra`,
      2.6,
    );
    sfx(a > oleadasDe(CURM.arena) ? 'impacto' : 'hit');
    setShake(0.35);
  }
}
