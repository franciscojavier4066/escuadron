import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { pasoEleccion } from '../client/js/dominio/partida/eleccion.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { PACTO, botinConPacto, danoConPacto, leerPacto, nivelDelPacto, oroConPacto } from '../client/js/dominio/partida/pacto.js';
import { SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { svI, svPick } from '../client/js/dominio/partida/pasivas.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { pasoBotin } from '../client/js/dominio/partida/recoger.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { vistaBarra } from '../client/js/presentacion/hud/barra/viewmodel.js';
import { crearEleccionVM } from '../client/js/presentacion/hud/eleccion/viewmodel.js';
import { crearPasivasVM } from '../client/js/presentacion/menu/pasivas/viewmodel.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { enemigo, jugador, partida, siempre } from './ayudas.mjs';

const PACTO_I = SVP.findIndex((s) => s.id === 'pacto');
const conPacto = (nivel, mas = {}) => jugador('mago', { pas: nivel ? [[PACTO_I, nivel]] : [], ...mas });
const sala = (...niveles) => {
  siempre(0.99); // sin críticos
  return partida(...niveles.map((n) => conPacto(n)));
};
// Lo que le quita a Q un golpe de 100 de un enemigo.
function golpe(h, Q, extra) {
  Q.hp = pstats(Q).maxhp;
  Q.lastHit = -9;
  const antes = Q.hp;
  dmgPlayer(Q, 100, 't', 0, 0, 0, extra === undefined ? { de: enemigo(h, Q, 30) } : extra);
  return antes - Q.hp;
}

test('cada nivel es más peligroso, y del III en adelante solo crece la recompensa', () => {
  const [, uno, dos, tres, cuatro, cinco] = [0, 1, 2, 3, 4, 5].map((n) => {
    const { h, P } = sala(n);
    return golpe(h, P);
  });
  assert.deepEqual([uno, dos, tres, cuatro, cinco], [125, 160, 220, 220, 220]);
  for (const clave of ['oro', 'botin']) PACTO[clave].reduce((a, b) => (assert.ok(b > a), b));
});

test('en una sala de 5 el peligro y la recompensa son de todos, y dos pactos no se suman', () => {
  const { h } = sala(0, 1, 0, 3, 0);
  assert.deepEqual(
    h.pl.map((Q) => golpe(h, Q)),
    [220, 220, 220, 220, 220],
  );
  h.dr = [{ id: 1, t: 'g', v: 100, x: h.pl[0].x, y: h.pl[0].y, life: 9 }];
  const antes = h.pl[0].gold;
  pasoBotin(h, [h.pl[0]], 0.05);
  assert.equal(h.pl[0].gold - antes, 210);
  assert.equal(botinConPacto(h), 2);
});

test('el terreno, el veneno y otros jugadores no pegan más', () => {
  const { h, P } = sala(3);
  assert.equal(golpe(h, P, null), 100);
  assert.equal(golpe(h, P, { pct: 0.1 }), 100);
});

test('se quita solo: al salir quien lo tiene y en la partida siguiente', () => {
  const { h } = sala(2, 0);
  assert.equal(golpe(h, h.pl[1]), 160);
  h.pl[0].left = 1;
  assert.equal(golpe(h, h.pl[1]), 100);
  assert.deepEqual([nivelDelPacto(h), oroConPacto(h), botinConPacto(h)], [0, 1, 1]);
  const otra = sala(0, 0);
  assert.equal(danoConPacto(otra.h), 1);
  assert.equal(golpe(otra.h, otra.h.pl[0]), 100);
});

test('sigue vigente al subirlo, al caer quien lo tiene y al juntarlo en una evolución', () => {
  const { h, P } = sala(1, 0);
  svI(P);
  P.so = [PACTO_I];
  svPick(P, 0);
  assert.equal(nivelDelPacto(h), 2);
  P.dead = 1;
  P.su = [0];
  assert.equal(golpe(h, h.pl[1]), 160);
});

test('en Enfrentamiento no hay pacto', () => {
  const w = WORLDS.findIndex((W) => W.maps?.some((m) => m.pvp)),
    { h } = partida(conPacto(3, { wm: [w, WORLDS[w].maps.findIndex((m) => m.pvp)] }), jugador('mago'));
  assert.equal(nivelDelPacto(h), 0);
});

test('a nadie le toca por no contestar, salvo que sea lo único', () => {
  const { P } = sala(0, 0);
  svI(P);
  Object.assign(P, { so: [PACTO_I, 1, 2], sot: 0.01 });
  pasoEleccion(P, 0.05);
  assert.deepEqual(P.sv, { 1: 1 });
  Object.assign(P, { so: [PACTO_I], sot: 0.01 });
  pasoEleccion(P, 0.05);
  assert.equal(P.sv[PACTO_I], 1);
});

test('el selector, el HUD de todos y la Tienda de pasivas avisan del riesgo', () => {
  const { P, h } = sala(1, 0);
  Object.assign(P, { so: [PACTO_I, 1], sot: 10, son: 1 });
  const G = JSON.parse(JSON.stringify(snap())),
    { opciones, porTiempo } = crearEleccionVM({ leer: () => leerJugador(G.pl[0]).pasivas, enviar() {} }).estado();
  assert.match(opciones[0].riesgo, /\+60 % de daño · oro \+65 %/);
  assert.deepEqual([opciones[1].riesgo, porTiempo], ['', 1]);
  const efectos = (g) =>
    vistaBarra({
      G: g,
      idx: 1,
      heroe: { y: 6000, cds: { q: 0, w: 0, e: 0, r: 0 }, jcd: 0 },
      yo: { rl: 'mago', lo: [] },
      recarga: () => 1,
    }).efectos.map((e) => e.texto);
  assert.match(efectos(G).join(), /Riesgo alto: Pacto I, enemigos \+25 %/);
  h.pl[0].left = 1;
  assert.deepEqual([leerPacto(snap().pl), efectos(snap())], [0, []]);
  const p = normProf({ pas: { pacto: 2 } }),
    ficha = crearPasivasVM({ leer: () => p, guardar() {} }).estado().fichas[PACTO_I];
  assert.ok(ficha.riesgo);
  assert.match(ficha.poder, /\+60 %.*→.*\+120 %/);
});
