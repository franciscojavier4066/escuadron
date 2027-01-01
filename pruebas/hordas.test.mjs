import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ajustarEnvio } from '../client/js/datos/ajustar-envio.js';
import { HORDAS, tiposDeHorda } from '../client/js/dominio/mundos/hordas.js';
import { CURM } from '../client/js/dominio/mundos/mapa.js';
import { ENJAMBRE, MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { entrarGuarida } from '../client/js/dominio/partida/crear.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { cuantosEnjambre, esEnjambre } from '../client/js/dominio/partida/enjambre.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { hayHordas, pasoHordas, topeHorda } from '../client/js/dominio/partida/hordas.js';
import { leerEnjambre } from '../client/js/dominio/partida/leer-resumen.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const mision = (wm, ...roles) => {
  semilla(7);
  const juego = partida(...roles.map((rl) => jugador(rl, { wm })));
  juego.h.t = 20;
  juego.h.mons = [];
  return juego;
};
const pasar = (h, s) => {
  for (let t = 0; t < s; t += 0.05) pasoHordas(h, h.pl, 0.05);
};
const deTipo = (h, t) => h.mons.filter((m) => m.t === t).length;

test('salen sin parar hasta el tope, vuelven a salir al caer y cada vez son más', () => {
  const { h } = mision([0, 0], 'mago');
  pasar(h, 15);
  const antes = topeHorda(h);
  assert.ok(cuantosEnjambre(h) >= antes - 1);
  h.mons = [];
  pasar(h, 15);
  assert.ok(cuantosEnjambre(h) >= antes);
  h.hordas.t = 180;
  assert.ok(topeHorda(h) > antes);
});

test('hay hordas en todas las misiones y sus tipos existen; no en la Torre, en Enfrentamiento ni donde se defiende por oleadas', () => {
  WORLDS.forEach((w, i) =>
    w.maps?.forEach((m, k) => {
      const { h } = mision([i, k], 'mago');
      assert.equal(hayHordas(h), !m.tower && !m.pvp && !m.vigilia, m.n);
      pasar(h, 5);
      assert.equal(cuantosEnjambre(h) > 0, hayHordas(h), m.n);
      for (let z = 0; z < m.z; z++) assert.ok(tiposDeHorda(CURM, z, m.z).every((t) => ENJAMBRE.includes(t)));
    }),
  );
  const { h } = mision([0, 4], 'mago');
  entrarGuarida(h);
  pasar(h, 5);
  assert.ok(cuantosEnjambre(h) > 0);
  assert.ok(tiposDeHorda(CURM, 0, 2).includes('Dc'));
});

test('la horda grande es de un solo tipo, rodea al héroe y espera si hay un jefe', () => {
  const { h, P } = mision([0, 0], 'mago');
  pasar(h, 1);
  h.mons = [];
  spawnMon('S');
  h.hordas.grande = 0;
  h.hordas.sale = 99;
  pasar(h, 1);
  assert.equal(cuantosEnjambre(h), 0);
  P.y -= 900;
  h.mons = [];
  pasar(h, 0.05);
  const L = h.mons;
  assert.equal(L.length, HORDAS.grande.cuantos[0] + HORDAS.grande.cuantos[1]);
  assert.equal(new Set(L.map((m) => m.t)).size, 1);
  assert.ok(L.some((m) => m.x < P.x) && L.some((m) => m.x > P.x) && L.some((m) => m.y < P.y) && L.some((m) => m.y > P.y));
  assert.equal(h.sev.at(-1)[1], 'hg');
  assert.equal(ENJAMBRE[h.sev.at(-1)[4]], L[0].t);
});

test('nunca hay más de 3 arqueros ni más monstruos que el límite', () => {
  const { h } = mision([0, 4], 'mago', 'tanque', 'soporte', 'sable', 'kael');
  h.gz = 2;
  for (let i = 0; i < 8; i++) {
    pasar(h, 30);
    assert.ok(deTipo(h, 'Ea') <= MON.Ea.tope);
    assert.ok(cuantosEnjambre(h) <= HORDAS.limite);
  }
});

test('el que se queda atrás vuelve a aparecer cerca', () => {
  const { h, P } = mision([0, 0], 'mago');
  pasar(h, 10);
  P.y -= 2200;
  h.gz = 2;
  pasar(h, 2);
  assert.ok(h.mons.every((m) => Math.hypot(m.x - P.x, m.y - P.y) <= HORDAS.perdido));
});

test('dan experiencia pero no oro ni objetos, y sueltan un «?» por jugador en cada meta', () => {
  const { h, P } = mision([0, 0], 'mago', 'tanque');
  pasar(h, 1);
  const tirar = (n) => {
    for (let i = 0; i < n; i++) {
      spawnMon('Eq');
      killMon(h.mons.pop(), P);
    }
  };
  tirar(HORDAS.pasivas[0] * 2 - 1);
  assert.equal(h.dr.length, 0);
  assert.ok(P.xp > 0 || P.lvl > 1);
  tirar(2);
  assert.deepEqual(
    h.dr.map((d) => [d.t, d.o]).sort((a, b) => a[1] - b[1]),
    [
      ['?', 0],
      ['?', 1],
    ],
  );
  h.dr = [];
  tirar(1500);
  assert.equal(h.dr.filter((d) => d.t !== '?').length, 0);
  assert.equal(h.hordas.dados, HORDAS.pasivas.length * 2);
});

test('con el jefe vencido se van y no salen más', () => {
  const { h } = mision([0, 0], 'mago');
  pasar(h, 10);
  h.ex = { x: 1200, y: 500, t: 0, go: 0 };
  pasar(h, 10);
  assert.equal(cuantosEnjambre(h), 0);
});

test('por la red viajan todos con su tipo, y caben', () => {
  const { h } = mision([0, 4], 'mago', 'tanque', 'soporte', 'sable', 'kael');
  h.gz = 2;
  while (cuantosEnjambre(h) < HORDAS.limite) spawnMon(ENJAMBRE[h.mons.length % ENJAMBRE.length]);
  h.mons.forEach((m, i) => Object.assign(m, { x: 1500 + i, y: 4500, stun: i % 2, slow: i % 3 }));
  const en = JSON.parse(JSON.stringify(snap())).en,
    L = leerEnjambre(en);
  L.sort((a, b) => a[0] - b[0]);
  assert.deepEqual(
    L.map((x) => [x[0], x[1], x[4], x[5], x[6]]),
    h.mons.filter(esEnjambre).map((m) => [m.id, m.t, 100, m.stun > 0 ? 1 : 0, m.slow > 0 ? 1 : 0]),
  );
  assert.ok(JSON.stringify(en).length < 800);
});

test('si el envío no cabe se quitan los de la horda más lejanos', () => {
  const { h, P } = mision([0, 4], 'mago');
  for (let i = 0; i < 30; i++) {
    spawnMon('Eq');
    Object.assign(h.mons.at(-1), { x: P.x, y: P.y - (30 - i) * 20 });
  }
  const g = JSON.parse(JSON.stringify(snap())),
    todo = JSON.stringify(g).length;
  assert.equal(ajustarEnvio(structuredClone(g), todo + 50).en.length, 30 * 4);
  const L = leerEnjambre(ajustarEnvio(g, todo - 200).en);
  assert.ok(JSON.stringify(g).length <= todo - 200);
  assert.equal(L[0][3], P.y - 20);
  assert.ok(L.length < 30 && L.every((m) => m[3] >= P.y - 20 * L.length));
});
