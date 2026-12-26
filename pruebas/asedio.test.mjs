import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ASEDIO } from '../client/js/dominio/mundos/asedio.js';
import { WH } from '../client/js/dominio/mundos/mapa.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { pasoAsedio, topeDemonios } from '../client/js/dominio/partida/asedio.js';
import { dmgMon, killMon } from '../client/js/dominio/partida/dano.js';
import { esEnjambre, infoEnjambre, sinEnjambre } from '../client/js/dominio/partida/enjambre.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { leerEnjambre } from '../client/js/dominio/partida/leer-resumen.js';
import { sortearMeteorito } from '../client/js/dominio/partida/meteorito.js';
import { pasoMonstruos } from '../client/js/dominio/partida/monstruos.js';
import { pasoAreas } from '../client/js/dominio/partida/proyectiles.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const wm = [WORLDS.findIndex((w) => w.id === 'abismo'), 0];
const torre = (...roles) => {
  semilla(11);
  const juego = partida(...roles.map((rl) => jugador(rl, { wm })));
  juego.h.t = 20;
  juego.h.mons = [];
  return juego;
};
const pasar = (h, s) => {
  for (let t = 0; t < s; t += 0.05) pasoAsedio(h, h.pl, 0.05);
};

test('salen demonios hasta el tope, y al caer unos salen otros', () => {
  for (const roles of [['mago'], ['mago', 'tanque', 'soporte', 'sable', 'kael']]) {
    const { h } = torre(...roles);
    pasar(h, 20);
    assert.equal(h.mons.filter(esEnjambre).length, topeDemonios(h));
    h.mons = [];
    pasar(h, 20);
    assert.equal(h.mons.filter(esEnjambre).length, topeDemonios(h));
  }
});

test('fuera de la Torre no hay asedio', () => {
  semilla(2);
  const { h, P } = partida(jugador('mago'));
  h.t = 20;
  for (let i = 0; i < 200; i++) {
    P.hp = 1e6;
    hostTick(0.05);
  }
  assert.ok(!h.asedio && h.aw.every((a) => !a.met));
});

test('en la Torre no cae el meteorito con recompensa', () => {
  torre('mago');
  assert.ok(Array.from({ length: 300 }, sortearMeteorito).every((M) => M === null));
});

test('los meteoritos quitan la parte de vida prometida y no dejan nada', () => {
  const { h, P } = torre('mago');
  P.rs = new Set();
  const { dano, aviso, radio } = ASEDIO.meteoritos;
  while (!h.aw.length) pasoAsedio(h, h.pl, 0.05);
  h.mons = [];
  const a = h.aw[0],
    vida = pstats(P).maxhp;
  assert.equal(a.r, radio);
  h.aw = [a];
  Object.assign(P, { x: a.x, y: a.y, hp: vida, sh: 0 });
  pasoAreas(h, h.pl, aviso + 0.01);
  assert.equal(P.hp, vida - Math.round(vida * dano[0]));
  assert.ok(P.ft > 0);
  assert.equal(h.mons.length + h.dr.length + h.aw.length, 0);
});

test('los demonios no dan oro, objetos, experiencia ni vida', () => {
  const { h, P } = torre('luchador');
  P.rs = new Set(['festin']);
  P.hp = 100;
  const S = { ...pstats(P), ls: 1 };
  for (let i = 0; i < 300; i++) {
    spawnMon('Di');
    const m = h.mons.pop();
    if (i % 2) killMon(m, P);
    else dmgMon(m, 1e4, P, S);
  }
  assert.equal(h.dr.length, 0);
  assert.deepEqual([P.xp, P.lvl, P.hp], [0, 1, 100]);
});

test('no empujan a los obeliscos ni al jefe', () => {
  const { h, P } = torre('mago');
  spawnMon('O');
  const o = Object.assign(h.mons[0], { x: 1000, y: WH - 500 });
  for (let i = 0; i < 8; i++) {
    spawnMon('Di');
    Object.assign(h.mons.at(-1), { x: 990, y: WH - 500 + i });
  }
  Object.assign(P, { x: 1200, y: WH - 500, hp: 1e6 });
  const [x, y] = [o.x, o.y];
  for (let i = 0; i < 20; i++) pasoMonstruos(h, h.pl, 0.05);
  assert.deepEqual([o.x, o.y], [x, y]);
});

test('no cuentan para limpiar el primer piso y se van al caer el jefe', () => {
  const { h, P } = torre('mago');
  h.gz = 0;
  h.tw = { z: 0, t: 0, done: 0 };
  pasar(h, 5);
  P.hp = 1e6;
  hostTick(0.05);
  assert.equal(h.gz, 1);
  h.ex = { x: 1200, y: 500, t: 0, go: 0 };
  const antes = h.aw.length;
  pasar(h, 5);
  assert.equal(h.mons.filter(esEnjambre).length, 0);
  assert.equal(h.aw.length, antes);
});

test('por la red viajan todos los demonios, aparte de los demás monstruos', () => {
  const { h } = torre('mago', 'tanque', 'soporte', 'sable', 'kael');
  for (let i = 0; i < 32; i++) spawnMon('k');
  pasar(h, 20);
  const m = h.mons.find(esEnjambre);
  Object.assign(m, { hp: m.mh / 2, stun: 1, slow: 1 });
  const g = JSON.parse(JSON.stringify(snap())),
    L = leerEnjambre(g.en);
  assert.equal(g.m.length, 32);
  assert.ok(g.m.every((x) => x[1] === 'k'));
  assert.equal(L.length, topeDemonios(h));
  assert.deepEqual(
    L.find((x) => x[0] === m.id),
    [m.id, 'Di', Math.round(m.x), Math.round(m.y), 50, 1, 1, null, 0, 0, null],
  );
  assert.ok(JSON.stringify(g.en).length < 500);
  assert.equal(infoEnjambre({ mons: sinEnjambre(h) }).length, 0);
  assert.deepEqual(leerEnjambre(undefined), []);
});
