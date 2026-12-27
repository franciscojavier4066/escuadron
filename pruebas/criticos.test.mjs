import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CRITICO, conCritico, probCritico } from '../client/js/dominio/mundos/criticos.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { FURIA } from '../client/js/dominio/mundos/tiempo.js';
import { dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { pasoMonstruos } from '../client/js/dominio/partida/monstruos.js';
import { pasoAreas, pasoProyectiles } from '../client/js/dominio/partida/proyectiles.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

const CRITICO_EN_PANTALLA = 17,
  GOLPE_EN_PANTALLA = 4;
const JEFES = Object.keys(MON).filter((t) => MON[t].boss);
const nace = (h, t, mas) => {
  spawnMon(t);
  return Object.assign(h.mons.at(-1), mas);
};

test('solo los jefes, subjefes y guardianes tienen críticos; el jefe final, más', () => {
  assert.equal(probCritico({ t: 'S' }), CRITICO.subjefe);
  assert.equal(probCritico({ t: 'J', fin: 1 }), CRITICO.jefe);
  assert.equal(probCritico({ t: 'b', gd: 3 }), CRITICO.subjefe);
  for (const t of ['r', 'h', 'Eq', 'Di']) assert.equal(probCritico({ t }), 0);
  assert.equal(probCritico(undefined), 0);
});

test('un crítico pega más, y el golpe de un enemigo común nunca lo es', () => {
  siempre(0.1);
  const { h, P, S } = partida(jugador('luchador'));
  const golpe = (t) => {
    P.hp = S.maxhp;
    dmgPlayer(P, 100, 't', 0, 0, 0, { por: nace(h, t) });
    return [S.maxhp - P.hp, h.ht.at(-1)[4]];
  };
  assert.deepEqual(golpe('S'), [175, CRITICO_EN_PANTALLA]);
  assert.deepEqual(golpe('r'), [100, GOLPE_EN_PANTALLA]);
});

test('un crítico no pasa del tope, y no debilita un golpe que ya lo pasaba', () => {
  assert.equal(conCritico(100, 1000), 175);
  assert.equal(conCritico(500, 1000), 600);
  assert.equal(conCritico(900, 1000), 900);
});

test('en la furia final un crítico del jefe no mata de un golpe a un héroe sano', () => {
  siempre(0.1);
  for (const rl of ['mago', 'soporte', 'tirador', 'luchador']) {
    const { h, P } = partida(jugador(rl)),
      S = pstats(P),
      m = nace(h, 'J', { fin: 1 });
    // Un golpe que por sí solo ya casi llega al tope.
    dmgPlayer(P, Math.min(m.dmg * FURIA.jefe.dano[1], S.maxhp * 0.55), 't', 0, 0, 0, { por: m });
    assert.equal(P.dead | 0, 0, rl);
    assert.ok(P.hp >= S.maxhp * (1 - CRITICO.tope) - 1, rl);
  }
});

// Con críticos seguros, un golpe normal en pantalla es de un ataque que no dice quién lo lanza (`de` o `por`).
for (const t of JEFES)
  test(`todos los ataques de ${MON[t].n} (${t}) pueden ser críticos`, () => {
    semilla(7);
    const { h, P } = partida(jugador('luchador')),
      antes = { ...CRITICO };
    Object.assign(CRITICO, { subjefe: 1, jefe: 1 });
    try {
      h.mons = [];
      const m = nace(h, t, { x: 1200, y: 900, mh: 1e6 });
      let criticos = 0;
      for (let k = 0; k < 15 * 120; k++) {
        m.hp = 1e6 * Math.max(0.1, 1 - k / 1500); // pasa por todas sus fases
        h.t += 1 / 15;
        // Dentro y fuera de su alcance, para que use todos los ataques.
        Object.assign(P, { x: m.x + (k % 300 < 150 ? 60 : 300), y: m.y, hp: 1e6, dead: 0, sh: 0, tsh: 0 });
        h.mons = [m];
        h.ht = [];
        pasoMonstruos(h, [P], 1 / 15);
        pasoProyectiles(h, [P], 1 / 15);
        pasoAreas(h, [P], 1 / 15);
        const tipos = h.ht.map((x) => x[4]);
        assert.ok(!tipos.includes(GOLPE_EN_PANTALLA), `segundo ${Math.round(k / 15)}`);
        criticos += tipos.filter((x) => x === CRITICO_EN_PANTALLA).length;
      }
      assert.ok(criticos > 5);
    } finally {
      Object.assign(CRITICO, antes);
    }
  });
