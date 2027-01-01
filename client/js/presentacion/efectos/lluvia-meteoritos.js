import { G, L, setShake, lejosDelOjo } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';

// Los meteoritos pequeños (Torre y Enfrentamiento) viajan como áreas avisadas: cuando una deja de llegar, ya cayó.
const FUEGO = ['#fff3b0', '#ffd166', '#ff7a1a', '#7c2d12'],
  CAIDO = 80; // avance desde el que cuenta como caído
let cayendo = new Map();
let partida = null;
export function impactosDeLluvia() {
  if (partida !== G.mid) {
    partida = G.mid;
    cayendo = new Map();
  }
  const ahora = new Map(G.aw.filter((a) => a[6]).map((a) => [a[0] + ',' + a[1], a]));
  for (const [k, [x, y, r, p]] of cayendo) {
    if (ahora.has(k) || p < CAIDO) continue;
    const d = L ? lejosDelOjo(x, y) : 1e9;
    if (d > 1200) continue;
    pxb(x, y, FUEGO, 22, 380, 0.6, { s: 8 });
    if (d < 600) sfx('boom');
    if (d < r * 1.6) setShake(0.35);
  }
  cayendo = ahora;
}
