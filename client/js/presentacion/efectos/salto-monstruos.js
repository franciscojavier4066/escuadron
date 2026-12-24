import { rnd } from '../../dominio/comun/util.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { FX, PART } from '../partida/estado.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

// Salto de un monstruo sobre una roca: polvo al salir y al caer, y una estela como la del Destello.
// `altura` llega del anfitrión de 0 a 100; `v.alto` son los píxeles que se levanta el dibujo.
export function animarSalto(v, altura, dt) {
  const D = MON[v.t],
    aire = altura > 0;
  if (aire !== !!v.aire) {
    v.aire = aire;
    pxb(v.x, v.y + D.r * 0.7, PAL.stone, D.boss ? 22 : 9, D.boss ? 170 : 100, 0.4);
    if (!aire) FX.push({ k: 'ring', x: v.x, y: v.y + D.r * 0.5, r: D.r * 1.6, c: '#e7cfa3', fill: 0, t: 0.25, m: 0.25 });
  }
  v.alto = (v.alto || 0) + ((altura / 100) * (34 + D.r * 0.6) - (v.alto || 0)) * (1 - Math.exp(-dt * 18));
  if (v.alto < 0.5) v.alto = 0;
  if (aire)
    for (let k = 0; k < 2; k++)
      PART.push({
        x: v.x + rnd(-D.r, D.r) * 0.5,
        y: v.y - v.alto + rnd(-D.r, D.r) * 0.5,
        vx: 0,
        vy: 0,
        t: 0.3,
        m: 0.3,
        c: D.col,
        s: D.boss ? 9 : 5,
      });
}
