import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { BOMBAS, GUSANOS, SORPRESAS } from '../client/js/dominio/mundos/sorpresas.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { HORDA } from '../client/js/dominio/mundos/vigilia/reserva.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { cuantosEnjambre } from '../client/js/dominio/partida/enjambre.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { hayHordas } from '../client/js/dominio/partida/hordas.js';
import { leerEnjambre } from '../client/js/dominio/partida/leer-resumen.js';
import { pasoMonstruos } from '../client/js/dominio/partida/monstruos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { salenBombas } from '../client/js/dominio/partida/sorpresas/bombas.js';
import { brotanGusanos } from '../client/js/dominio/partida/sorpresas/gusanos.js';
import { haySorpresas, pasoSorpresas } from '../client/js/dominio/partida/sorpresas/sorpresas.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const DT = 0.05;
// Sin el azar de esquivar ni el escudo del tanque, para medir el daño exacto.
const mision = (df, roles = ['mago'], wm = [0, 0]) => {
  semilla(3);
  const juego = partida(...roles.map((rl) => jugador(rl, { wm, df })));
  juego.h.mons = [];
  juego.h.t = 20;
  for (const P of juego.h.pl) {
    P.hp = pstats(P).maxhp;
    P.sh = 0;
    P.egc = 1e9;
  }
  return juego;
};
const correr = (h, s, que = pasoMonstruos) => {
  for (let t = 0; t < s; t += DT) {
    h.t += DT;
    que(h, h.pl, DT);
    h.mons = h.mons.filter((m) => m.hp > 0);
  }
};
const deTipo = (h, t) => h.mons.filter((m) => m.t === t).length;
const perdida = (P) => 1 - P.hp / pstats(P).maxhp;
const casi = (a, b) => assert.ok(Math.abs(a - b) < 0.006, `${a} y debía ser ${b}`);

test('salen desde Difícil, donde hay hordas y en la Vigilia', () => {
  for (let df = 0; df < 4; df++) {
    const { h } = mision(df);
    assert.equal(haySorpresas(h), df >= 1);
    correr(h, 70, pasoSorpresas);
    assert.equal(deTipo(h, 'Bo') > 0 && deTipo(h, 'Gu') > 0, df >= 1);
  }
  WORLDS.forEach((w, i) =>
    w.maps?.forEach((m, k) => {
      const { h } = mision(1, ['mago'], [i, k]);
      assert.equal(haySorpresas(h), hayHordas(h) || !!m.vigilia, m.n);
    }),
  );
  assert.ok(!HORDA.some((t) => MON[t].sorpresa), 'no van en la bolsa de las oleadas');
});

test('las bombas salen todas a la vez, alrededor de cada héroe', () => {
  const { h } = mision(1, ['mago', 'tanque']);
  correr(h, BOMBAS.primera - 1, pasoSorpresas);
  assert.equal(h.mons.length, 0);
  correr(h, 1.1, pasoSorpresas);
  assert.equal(deTipo(h, 'Bo'), BOMBAS.porHeroe[1] * 2);
});

test('la bomba llega, explota una vez y quita daño verdadero, igual al mago que al tanque', () => {
  for (const df of [1, 2, 3])
    for (const rl of ['mago', 'tanque']) {
      const { h, P } = mision(df, [rl]);
      salenBombas(h, P, 1);
      correr(h, 4);
      assert.equal(h.mons.length, 0);
      assert.equal(h.sev.filter((e) => e[1] === 'nb').length, 1);
      casi(perdida(P), BOMBAS.dano[df]);
    }
});

test('todas las bombas de un héroe no matan a uno sano', () => {
  for (const df of [1, 2, 3]) assert.ok(BOMBAS.porHeroe[df] * BOMBAS.dano[df] < 0.9);
});

test('derribada no explota, aturdida se detiene y sin alcanzar a nadie revienta sola', () => {
  const { h, P } = mision(1);
  salenBombas(h, P, 1);
  killMon(h.mons[0], P);
  correr(h, 2);
  assert.equal(perdida(P), 0);
  salenBombas(h, P, 1);
  const m = h.mons[0],
    { x, y } = m;
  m.stun = 99;
  correr(h, 1);
  assert.deepEqual([m.x, m.y], [x, y]);
  correr(h, BOMBAS.mecha);
  assert.equal(h.mons.length, 0);
  assert.equal(perdida(P), 0);
});

test('el gusano golpea al salir, frena y quita vida sin parar a quien se queda, y deja en paz a quien se va', () => {
  for (const df of [1, 2, 3]) {
    const { h, P } = mision(df, ['tanque']);
    brotanGusanos(h, P, 1, 9, h.pl);
    casi(perdida(P), GUSANOS.golpe[df]);
    correr(h, 1.98);
    casi(perdida(P), GUSANOS.golpe[df] + GUSANOS.porSegundo[df] * 2);
    assert.ok(P.bf.lag > 0);
    const antes = P.hp;
    P.x += GUSANOS.radio + 5;
    correr(h, GUSANOS.dura - 2.2);
    assert.equal(P.hp, antes);
    assert.equal(h.mons.length, 1, 'sigue afuera');
    correr(h, 0.3);
    assert.equal(h.mons.length, 0, 'se hunde');
  }
});

test('dos gusanos encimados no cobran doble, y aturdido no muerde', () => {
  const { h, P } = mision(1);
  brotanGusanos(h, P, 1, 9, []);
  brotanGusanos(h, P, 1, 9, []);
  correr(h, 0.98);
  casi(perdida(P), GUSANOS.porSegundo[1]);
  const antes = P.hp;
  h.mons.forEach((m) => (m.stun = 9));
  correr(h, 1);
  assert.equal(P.hp, antes);
});

test('brotan varias veces seguidas bajo donde esté el héroe y luego descansan', () => {
  const { h, P } = mision(1);
  const bajo = [];
  for (let t = 0; t < GUSANOS.primera + GUSANOS.entre * GUSANOS.brotes + 5; t += DT) {
    P.x = 1000 + t * 5;
    h.sev = [];
    pasoSorpresas(h, h.pl, DT);
    const e = h.sev.filter((q) => q[1] === 'ng');
    if (e.length) bajo.push(e.some((q) => Math.hypot(q[2] - P.x, q[3] - P.y) < 3) && e.length === 1 + GUSANOS.junto[1]);
  }
  assert.deepEqual(bajo, Array(GUSANOS.brotes).fill(true));
});

test('con el equipo completo no pasan del límite y viajan con su tipo', () => {
  const { h } = mision(3, ['mago', 'tanque', 'soporte', 'sable', 'kael']);
  for (let i = 0; i < 400; i++) {
    correr(h, 0.3, pasoSorpresas);
    assert.ok(cuantosEnjambre(h) <= SORPRESAS.limite);
  }
  const L = leerEnjambre(JSON.parse(JSON.stringify(snap())).en);
  assert.equal(L.filter((m) => m[1] === 'Gu').length, deTipo(h, 'Gu'));
  assert.ok(deTipo(h, 'Gu') > 0);
});
