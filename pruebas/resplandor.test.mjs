import assert from 'node:assert/strict';
import { test } from 'node:test';
import { medidas, pasoDeBrillo } from '../client/js/presentacion/dibujo/resplandor-medidas.js';

test('resplandor: un brillo que palpita usa pocas imágenes', () => {
  const usados = new Set(Array.from({ length: 1000 }, (_, i) => pasoDeBrillo(14 + Math.sin(i / 50) * 5)));
  assert.equal(usados.size, 11);
  assert.equal(pasoDeBrillo(-3), 0);
});

test('resplandor: la imagen deja lugar a la figura y a todo su brillo, con píxeles enteros', () => {
  for (const escala of [0.55, 1, 1.568, 2])
    for (const brillo of [0, 10, 19]) {
      const { px, mundo } = medidas(30, brillo, escala);
      assert.ok(Number.isInteger(px));
      assert.ok(px >= 30 * escala + brillo * 1.5);
      assert.ok(Math.abs(mundo * escala - px) < 1e-9);
    }
});
