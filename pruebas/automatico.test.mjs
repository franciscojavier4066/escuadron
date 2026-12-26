import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AUTO_ALCANCE, alcanceBasico, blancoAutomatico } from '../client/js/dominio/heroes/basico.js';
import { ROLES } from '../client/js/dominio/heroes/heroes.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { hostActions } from '../client/js/dominio/partida/acciones.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { jugador, partida, siempre } from './ayudas.mjs';

// Da un básico hacia la derecha contra un monstruo a `d` de distancia y dice si le pegó.
function pega(rl, d, au, t = 'r') {
  siempre(0.5);
  const { h, P } = partida(jugador(rl));
  h.mons = [];
  spawnMon(t);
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

const heroe = (rl, mas = {}) => ({ rl, x: 0, y: 0, ...mas });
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
  assert.equal(blancoAutomatico(heroe('mago'), [en(50, { t: 'P' }), en(60, { t: 'Cl' }), m]), m);
});

test('da prioridad a quien está hacia donde se apunta, y si ahí no hay nadie sigue atacando al más cercano', () => {
  const cerca = en(-100),
    apuntado = en(300),
    masLejos = en(400);
  assert.equal(blancoAutomatico(heroe('tirador', { rumbo: 0 }), [cerca, masLejos, apuntado]), apuntado);
  assert.equal(blancoAutomatico(heroe('tirador', { rumbo: Math.PI / 2 }), [cerca, apuntado]), cerca);
  assert.equal(blancoAutomatico(heroe('tirador', { rumbo: -Math.PI + 0.1 }), [en(-300, { y: 5 }), en(50)]).x, -300);
  assert.equal(blancoAutomatico(heroe('tirador', { rumbo: 0 }), [cerca, en(900)]), cerca);
});

test('no elige enemigos que ahora no reciben daño', () => {
  const lejos = en(300);
  assert.equal(blancoAutomatico(heroe('mago'), [en(80, { inv: true }), lejos]), lejos);
  assert.equal(blancoAutomatico(heroe('mago'), [en(80, { inv: true })]), null);
});

test('todo enemigo que elige le llega al anfitrión, aunque retroceda un poco antes', () => {
  for (const rl of Object.keys(ROLES)) {
    const { r } = MON.e;
    let d = 0;
    while (blancoAutomatico(heroe(rl), [en(d + 1, { t: 'e', r })])) d++;
    assert.ok(d > ROLES[rl].rng * AUTO_ALCANCE - 10, rl);
    assert.equal(pega(rl, d + 15, 1, 'e'), true, rl);
  }
});

test('en línea, el golpe le llega al elegido aunque ya se haya movido', () => {
  for (const rl of Object.keys(ROLES)) {
    siempre(0.5);
    const { h, P } = partida(jugador(rl));
    h.mons = [];
    spawnMon('m');
    const m = Object.assign(h.mons[0], { x: P.x + ROLES[rl].rng * AUTO_ALCANCE + 40, y: P.y, hp: 1e6, mh: 1e6 });
    // El invitado lo vio 50 px más abajo y más cerca.
    hostActions(P, { au: 1, act: [[1, 'b', m.x - 45, m.y + 50, m.id]] });
    assert.ok(m.hp < m.mh, rl);
  }
});

test('los básicos que llegan juntos por la red no se pierden, pero no se pega más rápido', () => {
  siempre(0.5);
  const { h, P } = partida(jugador('tanque')),
    cd = ROLES.tanque.acd,
    dados = (tiempos) => {
      let n = 0;
      for (const t of tiempos) {
        h.t = t;
        const antes = P.cd.b;
        P.cd.b = null;
        hostActions(P, { au: 0, act: [[P.seq + 1, 'b', P.x + 50, P.y]] });
        if (P.cd.b != null) n++;
        else P.cd.b = antes;
      }
      return n;
    };
  // Cuatro golpes a su ritmo que llegan con hasta 0.25 s de diferencia.
  assert.equal(dados([10, 10 + cd + 0.25, 10 + 2 * cd, 10 + 3 * cd + 0.2]), 4);
  // Diez veces por segundo durante 9 s: no pasa del tope de siempre.
  const n = dados(Array.from({ length: 90 }, (_, i) => 100 + i / 10));
  assert.ok(n <= Math.ceil(9.4 / (cd * 0.8)) + 1, String(n));
});

test('manteniendo el ataque sí se puede elegir un sello o una planta al apuntarles', () => {
  const planta = en(60, { t: 'P' }),
    m = en(-70);
  assert.equal(blancoAutomatico(heroe('tirador', { rumbo: 0, aMano: true }), [planta, m]), planta);
  assert.equal(blancoAutomatico(heroe('tirador', { rumbo: 0 }), [planta, m]), m);
  assert.equal(blancoAutomatico(heroe('tirador', { rumbo: Math.PI / 2, aMano: true }), [planta, m]), m);
});
