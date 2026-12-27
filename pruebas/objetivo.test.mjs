import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAZADORES, objetivoDe } from '../client/js/dominio/partida/objetivo.js';

const heroe = (rl, x) => ({ rl, x, y: 0 });
const enemigo = (id, mas = {}) => ({ id, t: 'r', x: 0, y: 0, ...mas });
const tanque = heroe('tanque', 100),
  mago = heroe('mago', 400);
const cazador = CAZADORES.CADA,
  comun = CAZADORES.CADA + 1;

test('un enemigo común ataca al más cercano y un cazador pasa del tanque', () => {
  assert.equal(objetivoDe(enemigo(comun), [tanque, mago]), tanque);
  assert.equal(objetivoDe(enemigo(cazador), [tanque, mago]), mago);
});

test('Provocar del tanque también atrae a los cazadores', () => {
  assert.equal(objetivoDe(enemigo(cazador, { taunt: 2, tp: tanque }), [tanque, mago]), tanque);
});

test('el cazador ataca al tanque si no hay nadie más cerca, y los jefes no cazan', () => {
  assert.equal(objetivoDe(enemigo(cazador), [tanque]), tanque);
  assert.equal(objetivoDe(enemigo(cazador), [tanque, heroe('mago', CAZADORES.alcance + 1)]), tanque);
  assert.equal(objetivoDe(enemigo(cazador, { t: 'S' }), [tanque, mago]), tanque);
  assert.equal(objetivoDe(enemigo(cazador), []), null);
});
