import { mapOf } from './mapa.js';

// Cómo camina un héroe junto a las rocas: si una le cierra el paso, la bordea en vez de quedarse empujándola.
const PEGADO = 6, // a esta distancia de la roca ya se considera que la toca
  RADIO = 16; // el del héroe

// Dirección [x, y] de `o` hacia (tx, ty), ya desviada por el borde de la roca que le estorba.
export function rumboLibre(o, tx, ty, mid) {
  const d = Math.hypot(tx - o.x, ty - o.y) || 1e-6;
  let ux = (tx - o.x) / d,
    uy = (ty - o.y) / d;
  for (const b of mapOf(mid)) {
    const bx = b.x - o.x,
      by = b.y - o.y,
      db = Math.hypot(bx, by) || 1e-3;
    if (db > b.r * 0.97 + RADIO + PEGADO) continue;
    const deFrente = (ux * bx + uy * by) / db;
    if (deFrente <= 0) continue; // se aleja de ella
    // Por el lado que ya le queda más cerca; justo de frente, siempre por el mismo.
    const lado = ux * by - uy * bx > 0 ? 1 : -1;
    ux = (lado * by) / db;
    uy = (-lado * bx) / db;
  }
  return [ux, uy];
}
