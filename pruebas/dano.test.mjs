import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dmgMon, dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { setDK } from '../client/js/dominio/partida/estado.js';
import { addPoison, dotTick } from '../client/js/dominio/partida/estados-alterados.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { jugador, partida, siempre } from './ayudas.mjs';

const monstruo = (h, t) => {
  spawnMon(t);
  return Object.assign(h.mons.at(-1), { hp: 1e6, mh: 1e6 });
};

test('la armadura reduce el daño físico y el verdadero la ignora', () => {
  siempre(0.5);
  const { P, S } = partida(jugador('luchador'));
  dmgPlayer(P, 100, 'f', 0);
  assert.equal(S.maxhp - P.hp, Math.round((100 * 100) / (100 + S.ar)));
  P.hp = S.maxhp;
  dmgPlayer(P, 100, 't', 0);
  assert.equal(S.maxhp - P.hp, 100);
});

test('el escudo se gasta antes que la vida', () => {
  siempre(0.5);
  const { P, S } = partida(jugador('luchador'));
  P.tsh = 60;
  dmgPlayer(P, 100, 't', 0);
  assert.equal(P.tsh, 0);
  assert.equal(P.hp, S.maxhp - 40);
});

test('la Placa reactiva del tanque reduce a la mitad un golpe cada 10 s', () => {
  siempre(0.5);
  const { P, S } = partida(jugador('tanque'));
  dmgPlayer(P, 100, 't', 0);
  assert.equal(S.maxhp - P.hp, 50);
  dmgPlayer(P, 100, 't', 0);
  assert.equal(S.maxhp - P.hp, 150);
});

test('un crítico hace 1.75 veces el daño', () => {
  siempre(0.999);
  const { h, P } = partida(jugador('luchador'));
  const m = monstruo(h, 'r');
  setDK('b');
  dmgMon(m, 100, P, { ...pstats(P), crit: 0, ls: 0 });
  assert.equal(m.mh - m.hp, 100);
  m.hp = m.mh;
  dmgMon(m, 100, P, { ...pstats(P), crit: 1, ls: 0 });
  assert.equal(m.mh - m.hp, 175);
});

test('la penetración sube el daño al monstruo', () => {
  siempre(0.999);
  const { h, P } = partida(jugador('luchador'));
  const m = monstruo(h, 'r');
  setDK('b');
  dmgMon(m, 100, P, { ...pstats(P), crit: 0, ls: 0, apen: 25 });
  assert.equal(m.mh - m.hp, 125);
});

test('el veneno se acumula hasta 3 cargas y quita 1.2 % de vida por segundo cada una', () => {
  siempre(0.5);
  const { P, S } = partida(jugador('luchador'));
  for (let i = 0; i < 5; i++) addPoison(P);
  assert.equal(P.vs, 3);
  dotTick(P, 0.5);
  assert.equal(S.maxhp - P.hp, Math.round(S.maxhp * 0.012 * 3 * 0.5));
});

test('a 0 de vida el jugador cae', () => {
  siempre(0.5);
  const { P, S } = partida(jugador('luchador'));
  dmgPlayer(P, S.maxhp + 1, 't', 0);
  assert.equal(P.dead, 1);
  assert.equal(P.hp, 0);
});
