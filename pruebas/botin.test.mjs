import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIF } from '../client/js/dominio/mundos/dificultad.js';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { icode, idec, rollAff } from '../client/js/dominio/objetos/calidad.js';
import { KIND, equipLo, kindLo, slotPrice } from '../client/js/dominio/objetos/equipo.js';
import { smCost, upS } from '../client/js/dominio/objetos/mejora.js';
import { bagGive, dropAt, pickItem, rollQ } from '../client/js/dominio/partida/botin.js';
import { pasoBotin } from '../client/js/dominio/partida/recoger.js';
import { defProf, normProf } from '../client/js/dominio/perfil/perfil.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const indice = (id) => ITEMS.indexOf(ITEM[id]);

test('cada objeto tiene dueño: va a quien menos lleva y solo ese lo recoge', () => {
  semilla(3);
  const { h } = partida(jugador('luchador'), jugador('mago'));
  const [A, B] = h.pl;
  A.found = [1, 2];
  dropAt(h, 'i', icode(indice('botas'), 0, 0), 500, 500, 0);
  const d = h.dr.at(-1);
  assert.equal(h.pl[d.o], B);
  Object.assign(A, { x: d.x, y: d.y });
  Object.assign(B, { x: d.x + 900, y: d.y });
  pasoBotin(h, [A, B], 0.1);
  assert.equal(A.found.length, 2);
  B.x = d.x;
  pasoBotin(h, [A, B], 0.1);
  assert.equal(B.found.length, 1);
});

test('si nadie lo recoge a tiempo, el objeto va solo a la bolsa de su dueño', () => {
  semilla(4);
  const { h, P } = partida(jugador('luchador'));
  dropAt(h, 'i', 5, 500, 500, 0);
  pasoBotin(h, [], 80);
  assert.deepEqual(P.found, [5]);
  assert.equal(h.dr.length, 0);
});

test('la bolsa de la misión guarda 16 objetos como máximo', () => {
  semilla(4);
  const { h, P } = partida(jugador('luchador'));
  for (let i = 0; i < 20; i++) bagGive(h, { o: 0, v: i });
  assert.equal(P.found.length, 16);
});

test('la calidad del botín respeta la dificultad y los sets no caen de monstruos comunes', () => {
  semilla(5);
  const permitidas = [[0], [0, 1], [1, 2], [2, 3]];
  for (let df = 0; df < DIF.length; df++) {
    partida(jugador('luchador', { df }));
    const vistas = new Set(Array.from({ length: 300 }, rollQ));
    assert.deepEqual([...vistas].sort(), permitidas[df]);
  }
  for (let i = 0; i < 300; i++) assert.equal(ITEMS[pickItem(true)].set, undefined);
});

test('la calidad da las estadísticas prometidas y la misma semilla da las mismas', () => {
  const botas = indice('botas');
  assert.equal(rollAff(botas, 0, 9).x.length, 0);
  assert.equal(rollAff(botas, 1, 9).x.length, 2);
  assert.ok([3, 4].includes(rollAff(botas, 2, 9).x.length));
  const D = rollAff(botas, 3, 9);
  assert.equal(D.x.length, 4);
  assert.ok(D.ps);
  assert.deepEqual(rollAff(botas, 3, 9), D);
  assert.deepEqual(idec(icode(botas, 3, 1234)), { i: botas, q: 3, sd: 1234 });
});

test('solo se equipa un objeto de cada tipo', () => {
  assert.equal(KIND.botas, KIND.botasg);
  assert.deepEqual(kindLo(['botas', 'casco', 'botasg']), ['botas', 'casco']);
  assert.deepEqual(equipLo(['botas'], 'botasg'), { lo: ['botasg'], old: 'botas' });
});

test('los espacios cuestan lo acordado con Francisco', () => {
  assert.deepEqual([4, 5, 6, 7, 8, 9, 10].map(slotPrice), [850, 1105, 1490, 2090, 3030, 4540, 6815]);
});

test('el herrero mejora 7 % por nivel hasta +9', () => {
  assert.ok(Math.abs(upS({ atk: 100 }, 9).atk - 163) < 1e-9);
  assert.equal(smCost(9).p, 0.2);
  assert.ok(!smCost(10));
});

test('un perfil dañado o viejo se repara sin perder lo válido', () => {
  assert.deepEqual(normProf(null).tot, defProf().tot);
  const p = normProf({ gold: -5, slots: 99, role: 'nadie', items: { botas: 1, inventado: 1 }, lo: ['botas', 'botas', 'casco'] });
  assert.equal(p.gold, 0);
  assert.equal(p.slots, 10);
  assert.equal(p.role, 'luchador');
  assert.deepEqual(Object.keys(p.items), ['botas']);
  assert.deepEqual(p.lo, ['botas']);
});
