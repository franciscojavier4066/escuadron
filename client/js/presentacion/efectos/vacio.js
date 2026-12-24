import { toast } from '../comun/toast.js';
import { FX, L, idx, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

// 'vg': un héroe (`a`) cruzó una grieta y perdió su escudo.
export function eventoVacio(k, x, y, a) {
  if (k !== 'vg' || (L && Math.hypot(L.x - x, L.y - y) > 1200)) return;
  pxb(x, y, PAL.arcane, 18, 220, 0.5, { s: 6 });
  FX.push({ k: 'wave', x, y, r: 90, t: 0.35, m: 0.35, pal: PAL.arcane });
  if (a !== idx) return;
  toast('La grieta rompió tu escudo', 1.4);
  setShake(0.25);
  sfx('hit');
}
