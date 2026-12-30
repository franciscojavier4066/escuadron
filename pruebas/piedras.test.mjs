import assert from 'node:assert/strict';
import { test } from 'node:test';
import { regeneracionDeEnergia, energiaMaxima } from '../client/js/dominio/heroes/energia.js';
import { GEMLV, GK } from '../client/js/dominio/objetos/piedras.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { H } from '../client/js/dominio/partida/estado.js';
import { pasoJugador } from '../client/js/dominio/partida/jugadores.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

const monstruo = (t) => {
  spawnMon(t, 500, 500);
  return Object.assign(H.mons.at(-1), { hp: 0 });
};
const vencer = (t, df, azar) => {
  const r = partida(jugador('mago', { df }), jugador('tanque', { df }));
  const m = monstruo(t);
  siempre(azar);
  killMon(m, r.P);
  return r.h.pl.map((P) => (P.gem || []).reduce((a, n) => a + n, 0));
};

test('Dragón, Rey Troll y Señor del Abismo dan piedras a cada jugador desde Difícil; los demás jefes no', () => {
  semilla(1);
  for (const t of ['D', 'Y', 'A']) {
    assert.deepEqual(vencer(t, 0, 0), [0, 0], t);
    [0.35, 0.5, 0.75].forEach((p, i) => {
      assert.deepEqual(vencer(t, i + 1, p - 0.01), [1, 1], t);
      assert.deepEqual(vencer(t, i + 1, p), [0, 0], t);
    });
  }
  for (const t of ['J', 'S', 'r']) assert.deepEqual(vencer(t, 3, 0), [0, 0], t);
});

test('la Piedra de energía puede salir y llega al perfil sin mover las otras', () => {
  semilla(1);
  const { h, P } = partida(jugador('mago', { df: 3 }));
  P.gem = GK.map((k) => (k === 'en' ? 1 : 0));
  const p = normProf({ gm: { vi: 2 } }); // perfil de antes de esta piedra
  assert.equal(p.gm.en, 0);
  const g = JSON.parse(JSON.stringify(snap()));
  cobrarMision(p, { g, st: g.pl[0], resultado: 'Victoria', heroe: 'mago', gastados: [0, 0, 0, 0], ahora: 1, fecha: '' });
  assert.deepEqual([p.gm.en, p.gm.vi], [1, 2]);
  assert.ok(h);
});

test('cada Piedra de energía suma 1 % de la energía máxima por segundo desde el nivel 20; a Kael nada', () => {
  semilla(1);
  const suma = (rl, lvl, lg) => {
    const { h, P } = partida(jugador(rl, { lo: ['filo', 'coraza'], lg }));
    P.lvl = lvl;
    pasoJugador(h, P, 0.1);
    return [regeneracionDeEnergia(P, pstats(P).ren) - regeneracionDeEnergia(P, 0), energiaMaxima(P)];
  };
  for (const [lg, n] of [
    [['en', ''], 1],
    [['en', 'en'], 2],
    [['fu', ''], 0],
  ]) {
    const [gana, maxima] = suma('mago', GEMLV, lg);
    assert.ok(Math.abs(gana - (maxima * n) / 100) < 1e-6);
  }
  assert.equal(suma('mago', GEMLV - 1, ['en', 'en'])[0], 0);
  assert.equal(suma('kael', GEMLV, ['en', 'en'])[0], 0);
});
