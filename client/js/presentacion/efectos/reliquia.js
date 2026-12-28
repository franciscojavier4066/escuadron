import { reliquiaDe } from '../../dominio/mundos/reliquias.js';
import { toast } from '../comun/toast.js';
import { deReliquia } from '../hud/registro/textos.js';
import { anotar } from '../hud/registro/vista.js';
import { FX, G, TXT, idx } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

// Alguien recogió la reliquia: lo ven y lo oyen todos, porque el bono es del equipo. `quien`: su lugar en la partida.
export function eventoReliquia(x, y, quien) {
  const reliquia = reliquiaDe(G.wd);
  if (!reliquia) return;
  const aviso = deReliquia({ reliquia, jugador: quien === idx ? '' : String(G.nm[quien] ?? '').slice(0, 16) });
  toast('✦ ' + aviso.texto, 3.5);
  anotar(aviso);
  sfx('lvl');
  TXT.push({ x, y: y - 50, s: reliquia.n, c: reliquia.col, z: 22, t: 1.6, m: 1.6 });
  FX.push({ k: 'wave', x, y, r: 240, t: 0.8, m: 0.8, pal: PAL.gold });
  pxb(x, y, PAL.gold, 40, 260, 0.9, { dr: 2, up: 40 });
}
