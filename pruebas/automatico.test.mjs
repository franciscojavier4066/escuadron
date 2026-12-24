import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AUTO_ALCANCE, alcanceBasico, blancoAutomatico } from '../client/js/dominio/heroes/basico.js';
import { ROLES } from '../client/js/dominio/heroes/heroes.js';
import { hostActions } from '../client/js/dominio/partida/acciones.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { jugador, partida, siempre } from './ayudas.mjs';

// Da un básico hacia la derecha contra un monstruo a `d` de distancia y dice si le pegó.
function pega(rl, d, au) {
  siempre(0.5);
  const { h, P } = partida(jugador(rl));
  h.mons = [];
  spawnMon('r');
  const m = Object.assign(h.mons.at(-1), { x: P.x + d, y: P.y, hp: 1e6, mh: 1e6 });
  hostActions(P, { au, act: [[1, 'b', m.x, m.y]] });
  return m.hp < m.mh;
}

test('el anfitrión acorta el básico de todos los héroes solo con el automático prendido', () => {
  for (const rl of Object.keys(ROLES)) {
    const borde = ROLES[rl].rng + 10; // al límite del alcance normal (el monstruo mide 16)
    assert.equal(pega(rl, borde, 0), true, rl);
    assert.equal(pega(rl, borde, undefined), true, rl);
    assert.equal(pega(rl, borde, 1), false, rl);
    assert.equal(pega(rl, ROLES[rl].rng * AUTO_ALCANCE + 8, 1), true, rl);
  }
});

const heroe = (rl, mas = {}) => ({ rl, x: 0, y: 0, destino: null, ...mas });
const en = (x, mas = {}) => ({ x, y: 0, r: 16, t: 'r', ...mas });

test('ataca al más cercano que alcanza y a nadie si están lejos', () => {
  const lejos = en(300),
    cerca = en(-200);
  assert.equal(blancoAutomatico(heroe('tirador'), [lejos, cerca]), cerca);
  assert.equal(blancoAutomatico(heroe('tirador'), [en(alcanceBasico('tirador', true) + 20)]), null);
  assert.equal(blancoAutomatico(heroe('tirador'), []), null);
});

test('no gasta plantas ni sellos: esos los decide el jugador', () => {
  const m = en(200);
  assert.equal(blancoAutomatico(heroe('mago'), [en(50, { t: 'P' }), en(60, { t: 'Q' }), m]), m);
});

test('un cuerpo a cuerpo que huye no se detiene; a distancia sí dispara al retirarse', () => {
  const m = en(60),
    huyendo = { destino: { x: -300, y: 0 } };
  assert.equal(blancoAutomatico(heroe('luchador', huyendo), [m]), null);
  assert.equal(blancoAutomatico(heroe('luchador', { destino: { x: 300, y: 0 } }), [m]), m);
  assert.equal(blancoAutomatico(heroe('luchador'), [m]), m);
  assert.equal(blancoAutomatico(heroe('tirador', huyendo), [m]), m);
});
