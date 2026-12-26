import { METEO, METEORITOS } from '../../dominio/mundos/meteoritos.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { toast } from '../comun/toast.js';
import { METEORITO, METEORITO_ROTO } from '../hud/registro/textos.js';
import { anotar } from '../hud/registro/vista.js';
import { FX, L, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PALM } from './paletas.js';

// Avisos, sonido y explosiones de cada momento del meteorito. Todos los jugadores reciben los mismos eventos.
export function eventoMeteorito(k, x, y, tipo) {
  const T = METEORITOS[tipo];
  if (!T) return;
  const pal = PALM[T.id],
    cerca = !L || Math.hypot(L.x - x, L.y - y) < 1400,
    temblar = (s) => cerca && setShake(s);
  if (k === 'mc') {
    toast(`☄ ¡Cae un meteorito ${T.art}! Sal del círculo`, METEO.aviso);
    sfx('caida');
  } else if (k === 'mi') {
    sfx('impacto');
    temblar(1);
    if (cerca) FX.push({ k: 'flash', c: T.col, t: 0.5, m: 0.5 });
    FX.push(
      { k: 'wave', x, y, r: METEO.radio, t: 0.6, m: 0.6, pal },
      { k: 'ring', x, y, r: METEO.radio * 0.7, c: T.col, fill: 1, t: 0.5, m: 0.5, pal },
    );
    pxb(x, y, pal, 70, 620, 0.9, { dr: 2.5, s: 9 });
    toast('¡Rompan el meteorito! El suelo a su alrededor hace daño', 3);
    if (T.drena) anotar(METEORITO);
  } else if (k === 'mo') {
    FX.push({ k: 'wave', x, y, r: 170, t: 0.45, m: 0.45, pal });
    pxb(x, y, pal, 26, 300, 0.6);
    temblar(0.25);
  } else if (k === 'mr') {
    sfx('boom');
    temblar(0.6);
    pxb(x, y, pal, 60, 480, 1, { s: 9, up: 60, g: 500 });
    if (T.sello) anotar(METEORITO_ROTO);
    toast('El meteorito se rompió… ¡algo sale de adentro!', 2);
  } else if (k === 'mg') {
    sfx('impacto');
    temblar(0.5);
    FX.push({ k: 'wave', x, y, r: 260, t: 0.7, m: 0.7, pal });
    toast(`¡${MON[T.guardian].n}!`, 2);
  } else if (k === 'mf') {
    sfx('lvl');
    toast(`¡${MON[T.guardian].n} cayó! Hay una recompensa para cada quien`, 3);
  }
}
