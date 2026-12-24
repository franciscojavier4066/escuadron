import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAXLV } from '../client/js/dominio/comun/constantes.js';
import { rkCap, rkPts } from '../client/js/dominio/heroes/habilidades.js';
import { ROLES } from '../client/js/dominio/heroes/heroes.js';
import { giveXp, xpNeed } from '../client/js/dominio/heroes/niveles.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { jugador, partida, semilla } from './ayudas.mjs';

test('con la experiencia justa se sube un nivel y sobra cero', () => {
  semilla(1);
  const { P, S } = partida(jugador('luchador'));
  giveXp(P, xpNeed(1) - 1);
  assert.equal(P.lvl, 1);
  giveXp(P, 1);
  assert.equal(P.lvl, 2);
  assert.equal(P.xp, 0);
  assert.equal(pstats(P).maxhp, S.maxhp + ROLES.luchador.hpL);
});

test('nadie pasa del nivel 20', () => {
  semilla(1);
  const { P } = partida(jugador('mago'));
  giveXp(P, 1e6);
  assert.equal(MAXLV, 20);
  assert.equal(P.lvl, 20);
  assert.equal(P.xp, 0);
});

test('la definitiva se aprende en 6, 11 y 16; Q W E llegan a rango 5', () => {
  assert.deepEqual(
    [5, 6, 10, 11, 15, 16, 20].map((l) => rkCap(l, 'r')),
    [0, 1, 1, 2, 2, 3, 3],
  );
  assert.deepEqual(
    [1, 3, 9, 20].map((l) => rkCap(l, 'q')),
    [1, 2, 5, 5],
  );
  assert.equal(rkPts(10, [3, 2, 1, 1]), 3);
});
