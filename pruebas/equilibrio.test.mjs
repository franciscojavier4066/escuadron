import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENER } from '../client/js/dominio/heroes/energia.js';
import { CLS, ROLES, ROLE_IDS } from '../client/js/dominio/heroes/heroes.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { svTick } from '../client/js/dominio/partida/pasivas.js';
import { jugador, partida, siempre } from './ayudas.mjs';

const fragil = (id) => ['mago', 'soporte'].includes(CLS(id));

test('equilibrio: magos y soportes recuperan más energía que los demás', () => {
  const regeneracion = (id) => ENER[id].e[2],
    fragiles = ROLE_IDS.filter(fragil).map(regeneracion),
    otros = ROLE_IDS.filter((id) => !fragil(id)).map(regeneracion);
  assert.ok(Math.min(...fragiles) >= 1.5 * Math.max(...otros));
});

test('equilibrio: magos y soportes empiezan con más vida que los tiradores, y menos que los tanques', () => {
  const vida = (cls) => ROLE_IDS.filter((id) => CLS(id) === cls).map((id) => ROLES[id].hp);
  for (const cls of ['mago', 'soporte']) {
    assert.ok(Math.min(...vida(cls)) > Math.max(...vida('tirador')));
    assert.ok(Math.max(...vida(cls)) < Math.min(...vida('tanque')));
  }
});

test('equilibrio: una Estrella fugaz a nivel 1 no acaba sola con un esqueleto', () => {
  siempre(0.99); // sin críticos
  const { h, P } = partida(jugador('mago', { pas: [[SVP.findIndex((s) => s.id === 'estrella'), 1]] }));
  h.mons = [];
  spawnMon('Eq');
  const m = h.mons.at(-1);
  Object.assign(m, { x: P.x + 60, y: P.y });
  const antes = m.hp;
  for (let t = 0; t < 1.4; t += 0.05) svTick(P, 0.05, h);
  assert.ok(m.hp < antes, 'la estrella cae');
  assert.ok(m.hp > 0, 'el esqueleto aguanta la primera');
});
