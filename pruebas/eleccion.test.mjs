import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { svOffer } from '../client/js/dominio/partida/pasivas.js';
import { SEGUNDOS_ELECCION } from '../client/js/dominio/partida/eleccion.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const pasar = (seg) => {
  for (let t = 0; t < seg; t += 0.05) hostTick(0.05);
};
function eligiendo(...jugadores) {
  semilla(4);
  const j = partida(...jugadores);
  j.h.meteo = null;
  pasar(0.2);
  svOffer(j.h.pl.at(-1));
  return j;
}

test('solo: todo se detiene sin límite de tiempo hasta que elige', () => {
  const { h, P, presencia } = eligiendo(jugador('mago'));
  spawnMon('m');
  const m = h.mons.at(-1);
  Object.assign(m, { x: P.x + 200, y: P.y });
  const antes = [h.t, P.hp, P.en, m.x, m.y];
  pasar(300);
  assert.deepEqual([h.t, P.hp, P.en, m.x, m.y], antes);
  assert.deepEqual([snap().pau, snap().pl[0][38][3]], [1, 0]);
  const [, segunda] = P.so;
  presencia[0].act = [[1, 'v1', 0, 0]];
  pasar(0.2);
  assert.deepEqual([P.sv, P.so, snap().pau], [{ [segunda]: 1 }, null, 0]);
  assert.ok(h.t > antes[0]);
});

test('una elección cuenta una sola vez y las otras acciones esperan sin perderse', () => {
  const { P, presencia } = eligiendo(jugador('mago'));
  P.sq = 1; // recogió dos «?» seguidos
  presencia[0].act = [
    [1, 'uq', 0, 0],
    [2, 'v0', 0, 0],
  ];
  pasar(1);
  assert.ok(P.so, 'la segunda oferta sigue esperando');
  assert.equal(P.son, 2);
  assert.equal((P.rk || [0])[0], 0);
  presencia[0].act.push([3, 'v0', 0, 0]);
  pasar(0.2);
  assert.equal(P.so, null);
  assert.equal(
    Object.values(P.sv).reduce((a, b) => a + b, 0),
    2,
  );
  assert.equal(P.rk[0], 1);
});

test('con amigos: no se pausa, no recibe daño y al acabarse el tiempo toma la primera', () => {
  const { h } = eligiendo(jugador('tanque'), jugador('mago')),
    [otro, P] = h.pl,
    t = h.t,
    [primera] = P.so;
  pasar(1);
  assert.ok(h.t > t);
  assert.equal(snap().pau, 0);
  assert.ok(snap().pl[1][38][3] > 0 && snap().pl[1][38][3] <= SEGUNDOS_ELECCION);
  const vida = [otro.hp, P.hp];
  for (const Q of h.pl) dmgPlayer(Q, 50, 't', 0);
  assert.ok(otro.hp < vida[0]);
  assert.equal(P.hp, vida[1]);
  pasar(SEGUNDOS_ELECCION);
  assert.deepEqual([P.so, P.sv], [null, { [primera]: 1 }]);
  pasar(0.5);
  assert.ok(!(P.bf.inv > 0), 'vuelve a recibir daño');
});

test('con amigos: puede elegir la que quiera antes de que se acabe', () => {
  const { h, presencia } = eligiendo(jugador('tanque'), jugador('mago')),
    P = h.pl[1],
    tercera = P.so[2];
  presencia[1].act = [[1, 'v2', 0, 0]];
  pasar(0.2);
  assert.deepEqual([P.so, P.sv], [null, { [tercera]: 1 }]);
});

test('si el amigo se va mientras eliges, quedas solo y la partida se pausa', () => {
  const { h } = eligiendo(jugador('tanque'), jugador('mago'));
  h.pl[0].left = h.pl[0].dead = 1;
  const t = h.t;
  pasar(30);
  assert.equal(h.t, t);
  assert.ok(h.pl[1].so);
});
