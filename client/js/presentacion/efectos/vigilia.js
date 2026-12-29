import { METEORITOS } from '../../dominio/mundos/meteoritos.js';
import { leerVigilia } from '../../dominio/partida/vigilia/leer.js';
import { toast } from '../comun/toast.js';
import { avisoVigilia } from '../hud/vigilia/viewmodel.js';
import { anotar } from '../hud/registro/vista.js';
import { FX, G, L, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { eventoMeteorito } from './meteorito.js';
import { PAL, PALM } from './paletas.js';

const onda = (x, y, r, pal) => FX.push({ k: 'wave', x, y, r, t: 0.6, m: 0.6, pal });
const cerca = (x, y) => !L || Math.hypot(L.x - x, L.y - y) < 1400;
// Lo que se ve en el lugar. La caída y el golpe se ven igual que los del meteorito de las misiones.
const VISUAL = {
  kc: (x, y, tipo) => eventoMeteorito('mc', x, y, tipo),
  ki: (x, y, tipo) => eventoMeteorito('mi', x, y, tipo),
  kr(x, y, tipo) {
    const pal = PALM[METEORITOS[tipo].id];
    onda(x, y, 300, pal);
    pxb(x, y, pal, 60, 480, 1, { s: 9, up: 60, g: 500 });
    if (cerca(x, y)) setShake(0.5);
  },
  kd(x, y) {
    onda(x, y, 260, PAL.fire);
    pxb(x, y, PAL.stone, 60, 420, 1, { s: 9, up: 80, g: 500 });
    if (cerca(x, y)) setShake(0.8);
  },
  ka: (x, y) => onda(x, y, 200, PAL.gold),
  kv: (x, y) => onda(x, y, 700, PAL.gold),
  ko: () => setShake(0.3),
};
// Avisos del Bastión de la Vigilia. Qué dicen lo decide hud/vigilia/viewmodel.js.
export function eventoVigilia(k, x, y, a, b) {
  VISUAL[k]?.(x, y, a, b);
  const aviso = avisoVigilia(k, a, b, leerVigilia(G.vg));
  if (!aviso) return;
  if (aviso.toast) toast(aviso.toast, aviso.dura);
  if (aviso.sonido) sfx(aviso.sonido);
  if (aviso.registro) anotar(aviso.registro);
}
