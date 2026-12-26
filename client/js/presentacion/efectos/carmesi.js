import { leerEspinas, leerRobo } from '../../dominio/partida/carmesi/avisos.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { toast } from '../comun/toast.js';
import { GOLEM, GOLEM_ROTO, deEspinas, deRobo } from '../hud/registro/textos.js';
import { anotar } from '../hud/registro/vista.js';
import { posOf } from '../partida/actualizar.js';
import { FX, G, L, TXT, idx, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { bolt, pxb } from './crear.js';
import { PAL } from './paletas.js';

// Lo que avisa el anfitrión en el Bastión Carmesí y con el robo de vida: efecto, texto flotante y registro.
const cerca = (x, y, d = 1300) => !L || Math.hypot(L.x - x, L.y - y) < d;
const flotante = (x, y, s, c, z = 17) => TXT.push({ x, y, s, c, z, t: 1.3, m: 1.3 });
const nombre = (i) => String(G.nm[i] ?? '').slice(0, 16);
const onda = (x, y, r, pal, t = 0.5) => FX.push({ k: 'wave', x, y, r, t, m: t, pal });

const EVENTOS = {
  // Un enemigo robó vida.
  cr(x, y, a, b) {
    const R = leerRobo(a, b);
    if (!R.tipo || !G.ps[R.jugador]) return;
    anotar(deRobo({ enemigo: MON[R.tipo].n, vida: R.vida, jugador: nombre(R.jugador) }));
    if (!cerca(x, y)) return;
    const p = posOf(R.jugador);
    bolt(p.x, p.y - 10, x, y - 10, '#fb7185', 0.35);
    flotante(x, y - MON[R.tipo].r - 18, `+${R.vida} HP (Drenaje)`, '#fda4af');
  },
  // La Cota devolvió daño o el equipo frenó el robo.
  cb(x, y, a, b) {
    const E = leerEspinas(a, b);
    if (!G.ps[E.jugador]) return;
    anotar(deEspinas({ ...E, jugador: E.jugador === idx ? '' : nombre(E.jugador) }));
    if (!cerca(x, y)) return;
    const p = posOf(E.jugador);
    if (E.bloqueo) flotante(p.x, p.y - 62, 'Anti-drenaje', '#a7f3d0');
    if (!E.reflejo) return;
    flotante(x, y - 14, `Reflejo -${E.reflejo}`, '#fde68a');
    pxb(x, y, PAL.gold, 8, 170, 0.4, { dr: 3 });
  },
  cg(x, y) {
    anotar(GOLEM);
    onda(x, y, 320, PAL.blood, 0.8);
    if (cerca(x, y)) sfx('caida');
  },
  cx(x, y) {
    anotar(GOLEM_ROTO);
    onda(x, y, 320, PAL.nature, 0.6);
  },
  // Un ataúd se abre.
  ce(x, y, r) {
    if (!cerca(x, y)) return;
    toast('¡Emboscada! Se abrió un ataúd', 1.6);
    onda(x, y, r * 1.6, PAL.gold, 0.9);
    pxb(x, y, PAL.stone, 24, 240, 0.7, { up: 60, g: 400 });
    setShake(0.25);
    sfx('boom');
  },
  ca: (x, y) => cerca(x, y, 700) && sfx('hit'),
  cj(x, y, r) {
    if (!cerca(x, y)) return;
    pxb(x, y, PAL.steel, 26, 60, 0.5, { r, dr: 2 });
    setShake(0.2);
    sfx('no');
  },
  ck(x, y, r) {
    if (!cerca(x, y)) return;
    onda(x, y, r, PAL.gold, 0.4);
    pxb(x, y, PAL.steel, 30, 320, 0.5, { r: r * 0.8, dr: 2 });
    sfx('boom');
  },
  cd: (x, y, r) => pxb(x, y, PAL.blood, 30, 40, 1.1, { r, dr: 1 }),
  cc(x, y) {
    toast('¡Cálices de sangre! Rómpelos: curan al jefe', 2.2);
    onda(x, y, 240, PAL.gold, 0.6);
    sfx('caida');
  },
  cl: (x, y, a, b) => cerca(x, y) && bolt(x, y - 10, a, b - 10, '#fde047', 0.3),
};
export const eventoCarmesi = (k, x, y, a, b) => EVENTOS[k]?.(x, y, a, b);
