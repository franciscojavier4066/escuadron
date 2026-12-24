import { CURM } from '../../mundos/mapa.js';
import { anilloEn } from '../../mundos/terreno/anillos.js';
import { centroArena } from '../../mundos/terreno/arena.js';

// Suelta un anillo desde la orilla de la arena hacia el centro, con un hueco para pasar.
function soltar(h) {
  const { balas, hueco, rapidez, dano } = CURM.anillos,
    c = centroArena(),
    R = h.cam.r - 30,
    abre = Math.floor(Math.random() * balas);
  for (let k = hueco; k < balas; k++) {
    const a = ((abre + k) / balas) * 6.283,
      [ux, uy] = [Math.cos(a), Math.sin(a)];
    h.ep.push({
      x: c.x + ux * R,
      y: c.y + uy * R,
      vx: -ux * rapidez,
      vy: -uy * rapidez,
      t: R / rapidez,
      pct: dano,
      tr: 1,
      el: 0,
      tipo: 'v',
      pasa: 1,
    });
  }
}
export function pasoAnillos(h) {
  const A = anilloEn(h.t);
  if (!A || !h.cam || h.ex) return;
  const antes = h.aniloN;
  h.aniloN = A.n;
  if (antes == null || antes === A.n || h.cam.fase === 'descansa' || h.cam.fase === 'fin') return;
  soltar(h);
}
