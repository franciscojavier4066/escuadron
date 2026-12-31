import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { pasoEleccion } from '../client/js/dominio/partida/eleccion.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import {
  PACTO,
  botinConPacto,
  enemigosConPacto,
  danoConPacto,
  leerPacto,
  nivelDelPacto,
  oroConPacto,
} from '../client/js/dominio/partida/pacto.js';
import { SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { svI, svPick } from '../client/js/dominio/partida/pasivas.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { pasoBotin } from '../client/js/dominio/partida/recoger.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { HORDAS } from '../client/js/dominio/mundos/hordas.js';
import { topeDemonios } from '../client/js/dominio/partida/asedio.js';
import { esEnjambre } from '../client/js/dominio/partida/enjambre.js';
import { hordeTick, wakePacks } from '../client/js/dominio/partida/grupos.js';
import { pasoHordas, topeHorda } from '../client/js/dominio/partida/hordas.js';
import { pasoArena } from '../client/js/dominio/partida/terreno/arena.js';
import { pasoOleadas } from '../client/js/dominio/partida/vigilia/oleadas.js';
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

// Cuántos salen en cada lugar donde aparecen enemigos.
const MUNDO = (cumple) => {
  const w = WORLDS.findIndex((W) => W.maps?.some(cumple));
  return [w, WORLDS[w].maps.findIndex(cumple)];
};
const vivos = (h, cuales = () => true) => h.mons.filter((m) => m.hp > 0 && cuales(m)).length;
const LUGARES = {
  'grupo del mapa': [
    [0, 0],
    (h, P) => {
      const p = h.pk.find((q) => !q.sub && !q.boss);
      h.pk = [p];
      h.t = 5;
      Object.assign(P, { x: p.x, y: p.y });
      wakePacks(h, h.pl);
      return vivos(h);
    },
  ],
  emboscada: [
    [0, 0],
    (h, P) => {
      Object.assign(h, { hd: 1, hdt: 0, t: 20 });
      hordeTick(h, [P], 0.05);
      return vivos(h);
    },
  ],
  horda: [
    [0, 0],
    (h) => {
      h.t = HORDAS.inicio;
      for (let k = 0; k < 20; k++) pasoHordas(h, h.pl, HORDAS.cada);
      return vivos(h, esEnjambre);
    },
  ],
  'oleada de una arena': [
    MUNDO((m) => m.arena),
    (h) => {
      pasoArena(h, 6);
      return h.cam.cola.length;
    },
  ],
  'oleada del Bastión de la Vigilia': [
    MUNDO((m) => m.vigilia),
    (h) => {
      h.vg.t = 0;
      pasoOleadas(h, 0.05);
      return h.vg.cola.length + h.vg.horda.length;
    },
  ],
  'demonios de la Torre': [MUNDO((m) => m.tower), (h) => topeDemonios(h)],
};
for (const [nombre, [wm, contar]] of Object.entries(LUGARES))
  test(`con el Pacto salen más enemigos: ${nombre}`, () => {
    const cuenta = (nivel) => {
      siempre(0.5);
      const { h, P } = partida(conPacto(nivel, { wm }));
      h.mons = [];
      return contar(h, P);
    };
    const [sin, uno, dos, tres] = [0, 1, 2, 3].map(cuenta);
    assert.ok(sin > 0 && uno >= sin && dos > sin && tres > dos, [sin, uno, dos, tres].join());
    assert.ok(Math.abs(tres / sin - 1.5) < 0.2, `${sin} → ${tres}`);
    assert.equal(cuenta(5), tres);
  });

test('la cantidad de enemigos vuelve a la normal al salir quien tiene el Pacto, y la horda respeta el límite de la red', () => {
  const { h } = sala(3, 0, 0, 0, 0);
  assert.equal(enemigosConPacto(h), 1.5);
  h.hordas = { t: 600 };
  assert.equal(topeHorda(h), HORDAS.limite);
  h.pl[0].left = 1;
  assert.equal(enemigosConPacto(h), 1);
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
  assert.match(opciones[0].riesgo, /\+30 % de enemigos y \+60 % de su daño · oro \+65 %/);
  assert.deepEqual([opciones[1].riesgo, porTiempo], ['', 1]);
  const efectos = (g) =>
    vistaBarra({
      G: g,
      idx: 1,
      heroe: { y: 6000, cds: { q: 0, w: 0, e: 0, r: 0 }, jcd: 0, hech: ['destello', ''], hcd: {} },
      yo: { rl: 'mago', lo: [] },
      recarga: () => 1,
    }).efectos.map((e) => e.texto);
  assert.match(efectos(G).join(), /Riesgo: Pacto I, \+15 % enemigos, \+25 % daño/);
  h.pl[0].left = 1;
  assert.deepEqual([leerPacto(snap().pl), efectos(snap())], [0, []]);
  const p = normProf({ pas: { pacto: 2 } }),
    ficha = crearPasivasVM({ leer: () => p, guardar() {} }).estado().fichas[PACTO_I];
  assert.ok(ficha.riesgo);
  assert.match(ficha.poder, /\+60 %.*→.*\+120 %/);
});
