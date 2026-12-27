import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AUTOMATICAS, habilidadAutomatica } from '../client/js/dominio/heroes/habilidades-automaticas.js';
import { ROLE_IDS } from '../client/js/dominio/heroes/heroes.js';
import { hostActions } from '../client/js/dominio/partida/acciones.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { pasoAreas } from '../client/js/dominio/partida/proyectiles.js';
import { jugador, partida, siempre } from './ayudas.mjs';

const TODAS = ['q', 'w', 'e', 'r'];
const yo = (mas = {}) => ({ x: 0, y: 0, vida: 1, ...mas });
const en = (x, mas = {}) => ({ x, y: 0, t: 'r', ...mas });
const elige = (rl, enemigos, mas = {}) => habilidadAutomatica({ rl, yo: yo(), listas: TODAS, enemigos, ...mas });

test('sin enemigos cerca, ningún héroe gasta sus habilidades', () => {
  for (const rl of ROLE_IDS) {
    assert.equal(elige(rl, []), null, rl);
    assert.equal(elige(rl, [en(2000)], { yo: yo({ vida: 0.2 }) })?.k ?? null, rl === 'soporte' ? 'r' : null, rl);
  }
});

test('las que mueven al héroe no salen solas', () => {
  assert.deepEqual([AUTOMATICAS.voltra.e, AUTOMATICAS.sable.w, AUTOMATICAS.gorrak.r], [undefined, undefined, undefined]);
});

test('solo lanza las que están listas y no a quien no recibe daño ni a las plantas', () => {
  assert.equal(elige('mago', [en(300)], { listas: ['q'] }).k, 'q');
  assert.equal(elige('mago', [en(300)], { listas: [] }), null);
  assert.equal(elige('mago', [en(300, { inv: true }), en(100, { t: 'P' })]), null);
});

test('la definitiva espera a que haya varios enemigos o un jefe', () => {
  assert.notEqual(elige('mago', [en(300)]).k, 'r');
  assert.equal(elige('mago', [en(300), en(310), en(320), en(330)]).k, 'r');
  assert.equal(elige('mago', [en(300, { t: 'J' })]).k, 'r');
});

test('curar y proteger van al más herido, y el Soporte revive', () => {
  const amigo = { x: 200, y: 50, vida: 0.4, caido: false };
  assert.deepEqual(elige('soporte', [en(300)], { aliados: [amigo], listas: ['w'] }), { k: 'w', x: 200, y: 50 });
  assert.equal(elige('soporte', [en(300)], { aliados: [{ ...amigo, vida: 1 }], listas: ['w'] }), null);
  assert.equal(elige('soporte', [], { aliados: [{ ...amigo, caido: true }] }).k, 'r');
});

test('quien paga con vida deja de atacar solo cuando le queda poca', () => {
  assert.ok(elige('kael', [en(80)]));
  assert.equal(elige('kael', [en(80)], { yo: yo({ vida: 0.45 }) }), null);
  assert.equal(elige('kael', [en(80)], { yo: yo({ vida: 0.3 }) }).k, 'r');
});

test('las de daño le llegan al enemigo desde el borde de su alcance', () => {
  for (const rl of ROLE_IDS)
    for (const [k, U] of Object.entries(AUTOMATICAS[rl])) {
      if (U.vida || ['luchadorq', 'tanquee', 'tanquer', 'tiradorw', 'kaelw', 'tempoe', 'sabler'].includes(rl + k)) continue;
      siempre(0.5);
      const { h, P } = partida(jugador(rl));
      Object.assign(P, { rk: [1, 1, 1, 1], en: 1e4 });
      h.mons = [];
      spawnMon('r');
      const m = Object.assign(h.mons.at(-1), { x: P.x + U.alcance, y: P.y, hp: 1e6, mh: 1e6 });
      hostActions(P, { act: [[1, k, m.x, m.y]] });
      for (let i = 0; i < 40; i++) pasoAreas(h, [P], 0.05);
      assert.ok(m.hp < m.mh, rl + k);
    }
});
