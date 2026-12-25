import assert from 'node:assert/strict';
import test from 'node:test';

import { CURM, WH, mapOf, pushOut, setMap } from '../client/js/dominio/mundos/mapa.js';
import { rumboLibre } from '../client/js/dominio/mundos/rodeo.js';

// Camina como el juego, 60 veces por segundo, y dice cuánto tardó de más respecto a la línea recta (Infinity = no llegó).
function demora(mid, x, y, tx, ty, rumbo) {
  const o = { x, y },
    paso = 235 / 60,
    recta = Math.hypot(tx - x, ty - y) / 235;
  for (let i = 0; i < 60 * (recta + 3); i++) {
    if (Math.hypot(tx - o.x, ty - o.y) <= paso) return i / 60 - recta;
    const [ux, uy] = rumbo(o, tx, ty, mid);
    o.x += ux * paso;
    o.y += uy * paso;
    pushOut(o, 16, mid);
  }
  return Infinity;
}
const recto = (o, tx, ty) => {
  const d = Math.hypot(tx - o.x, ty - o.y);
  return [(tx - o.x) / d, (ty - o.y) / d];
};

test('una roca de la Torre no traba al héroe: la bordea y llega', () => {
  setMap(4, 0);
  assert.equal(CURM.lay, 'torre');
  const mid = 'rodeo-torre',
    rocas = mapOf(mid).filter((b) => b.x > 250 && b.x < 2150 && b.y > 300 && b.y < WH - 300);
  assert.ok(rocas.length > 8);
  let lentoAntes = 0;
  for (const b of rocas)
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2,
        p = [b.x - Math.cos(a) * 150, b.y - Math.sin(a) * 150, b.x + Math.cos(a) * 150, b.y + Math.sin(a) * 150];
      if (demora(mid, ...p, recto) > 1) lentoAntes++;
      if ([p[0], p[2]].some((x) => x < 240 || x > 2160)) continue; // junto al muro no hay por dónde pasar
      assert.ok(demora(mid, ...p, rumboLibre) < 0.6, `roca ${Math.round(b.x)},${Math.round(b.y)} ángulo ${k}`);
    }
  assert.ok(lentoAntes > 0, 'sin bordear sí se trababa');
});
