import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rkPts } from '../client/js/dominio/heroes/habilidades.js';
import { conPendientes } from '../client/js/presentacion/partida/subidas.js';

test('una subida sin confirmar ya cuenta: la segunda pulsación no gasta otro punto', () => {
  const rangos = [1, 0, 0, 0];
  const ahora = conPendientes(rangos, { q: { rango: 2, t: 100 } }, 200);
  assert.deepEqual(ahora, [2, 0, 0, 0]);
  assert.equal(rkPts(2, ahora), 0);
  assert.deepEqual(rangos, [1, 0, 0, 0]);
});

test('al confirmarla el anfitrión no se cuenta dos veces, y si nunca llega se olvida', () => {
  const pendientes = { q: { rango: 2, t: 100 } };
  assert.deepEqual(conPendientes([2, 1, 0, 0], pendientes, 200), [2, 1, 0, 0]);
  assert.deepEqual(conPendientes([1, 0, 0, 0], pendientes, 1200), [1, 0, 0, 0]);
});
