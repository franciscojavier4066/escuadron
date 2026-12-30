import { KITS } from '../../dominio/heroes/kits/index.js';
import { masCercano } from '../../dominio/partida/habilidades/objetivos.js';
import { posOf } from './actualizar.js';
import { kbPt, sinCursor } from './controles.js';
import { G, L, camX, camY, idx, mouse, mvList } from './estado.js';

export const mouseWorld = () => ({ x: mouse.x + camX, y: mouse.y + camY });

const lejos = (p) => Math.hypot(p.x - L.x, p.y - L.y);
// El piloto más herido a su alcance; si nadie lo está, él mismo.
function aliadoHerido(alcance) {
  return G.pl
    .map((st, i) => ({ ...posOf(i), i, caido: st[6] || st[15], vida: st[0] / st[1] }))
    .filter((p) => !p.caido && (p.i === idx || lejos(p) < alcance))
    .reduce((a, p) => (p.vida < a.vida ? p : a), { x: L.x, y: L.y, vida: 1 });
}
// A dónde va la habilidad: al cursor o, sin cursor, a quien le conviene.
export function puntoDe(rl, k) {
  const kit = KITS[rl][k],
    p = !sinCursor() ? mouseWorld() : kit.apunta === 'aliado' ? aliadoHerido(kit.alcance) : kbPt();
  if (kit.salto?.hacia !== 'espalda') return p;
  // Salta sobre un enemigo de verdad, no sobre el suelo donde está el cursor.
  const m = masCercano(
    mvList().filter((v) => lejos(v) < kit.salto.alcance),
    p.x,
    p.y,
  );
  return m ? { x: m.x, y: m.y } : p;
}
