import { HECHIZO } from '../../dominio/hechizos/catalogo.js';
import { FX, TXT, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { bolt, pxb } from './crear.js';
import { PAL } from './paletas.js';

const poner = (f) => FX.push({ m: f.t, ...f });
const letrero = (x, y, s, c) => TXT.push({ x, y, s, c, z: 18, t: 1, m: 1 });

// Lo que se ve de los hechizos de D y F. (x, y): dónde cae; `i`: a qué jugador sigue el efecto.
const EFECTOS = {
  ia(x, y) {
    for (const lado of [-30, 0, 30]) bolt(x + lado, y - 320, x, y, '#fb923c', 0.35);
    poner({ k: 'ring', x, y, r: 90, c: '#fb923c', fill: 1, t: 0.45, pal: PAL.fire });
    poner({ k: 'wave', x, y, r: 150, t: 0.4, pal: PAL.gold });
    pxb(x, y, PAL.fire, 34, 320, 0.6, { dr: 3 });
    setShake(0.3);
    sfx('hit');
  },
  ic(x, y, i) {
    poner({ k: 'aura', x, y, r: 40, t: 1, pi: i, pal: PAL.nature });
    poner({ k: 'wave', x, y, r: 110, t: 0.5, pi: i, pal: PAL.nature });
    pxb(x, y, PAL.nature, 22, 90, 0.8, { dr: 2, up: 60 });
  },
  ie(x, y) {
    poner({ k: 'ring', x, y, r: 60, c: '#c084fc', fill: 1, t: 0.6, pal: PAL.arcane });
    pxb(x, y - 20, PAL.arcane, 26, 110, 0.8, { dr: 2 });
    letrero(x, y - 60, '¡Debilitado!', '#d8b4fe');
  },
  ib(x, y, i) {
    poner({ k: 'bubble', x, y, r: 38, t: HECHIZO.barrera.dura / 2, pi: i, pal: PAL.gold });
    poner({ k: 'wave', x, y, r: 90, t: 0.4, pi: i, pal: PAL.gold });
  },
  if(x, y, i) {
    poner({ k: 'aura', x, y, r: 34, t: HECHIZO.fantasmal.dura, pi: i, pal: PAL.ice });
    pxb(x, y, PAL.ice, 24, 160, 0.6, { dr: 2 });
  },
  ip(x, y, i) {
    poner({ k: 'wave', x, y, r: 130, t: 0.5, pi: i, pal: PAL.storm });
    pxb(x, y, PAL.nature, 26, 170, 0.6, { dr: 2, up: 40 });
  },
};
export function eventoHechizo(k, x, y, i) {
  EFECTOS[k]?.(x, y, i);
}
