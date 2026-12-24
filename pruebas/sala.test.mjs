import assert from 'node:assert/strict';
import test from 'node:test';
import { escuadron, fueraDelEscuadron, paraJugar, sigueEnEscuadron } from '../client/js/dominio/sala/escuadron.js';

const j = (peer, s) => ({ peer, s: { rl: 'tanque', rdy: 1, rt: 1, mid: '', ...s } });
const ids = (l) => l.map((o) => o.peer).join('');

test('el anfitrión conserva su lugar mientras ve el resumen', () => {
  const sala = [j('b', { rt: 20 }), j('a', { rt: 10, mid: 'm1' })];
  assert.equal(ids(escuadron(sala)), 'ab');
  assert.equal(ids(paraJugar(escuadron(sala))), 'b');
});

test('quien sigue jugando o no está listo aparece aparte', () => {
  const sala = [j('a', {}), j('b', { rdy: 0, mid: 'm1' }), j('c', { rdy: 0 })];
  assert.equal(ids(escuadron(sala)), 'a');
  assert.deepEqual(
    fueraDelEscuadron(sala).map((o) => [o.peer, o.jugando]),
    [
      ['b', true],
      ['c', false],
    ],
  );
});

test('al terminar se sigue en el escuadrón, salvo al abandonar o jugar solo sin sala', () => {
  assert.equal(sigueEnEscuadron({ abandono: false, codigo: 'ABCDE', pilotos: 1 }), true);
  assert.equal(sigueEnEscuadron({ abandono: false, codigo: '', pilotos: 2 }), true);
  assert.equal(sigueEnEscuadron({ abandono: true, codigo: 'ABCDE', pilotos: 2 }), false);
  assert.equal(sigueEnEscuadron({ abandono: false, codigo: '', pilotos: 1 }), false);
});
