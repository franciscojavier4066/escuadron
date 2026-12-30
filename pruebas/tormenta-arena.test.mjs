import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fueraDelCirculo, tapaTodo } from '../client/js/presentacion/dibujo/fuera-del-circulo.js';

const c = { x: 100, y: 100 };

test('tormenta: de cada raya se pinta justo lo que queda fuera del círculo', () => {
  for (let y = 40; y <= 160; y += 7)
    for (let x = 20; x <= 180; x += 5) {
      const tramos = fueraDelCirculo(x, 32, y, c, 50);
      for (let p = x + 0.5; p < x + 32; p++) {
        const pintado = tramos.some(([d, l]) => p > d && p < d + l);
        if (Math.abs(Math.hypot(p - c.x, y - c.y) - 50) > 1e-6) assert.equal(pintado, Math.hypot(p - c.x, y - c.y) > 50);
      }
    }
});

test('tormenta: una raya más larga que el círculo queda en dos tramos', () => {
  assert.deepEqual(fueraDelCirculo(0, 200, 100, c, 50), [
    [0, 50],
    [150, 50],
  ]);
});

test('tormenta: si el círculo tapa la pantalla no hay nada que pintar', () => {
  assert.equal(tapaTodo(c, 100, 50, 50, 100, 100), true);
  assert.equal(tapaTodo(c, 60, 50, 50, 100, 100), false);
});
