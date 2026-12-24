import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURM, WH } from '../client/js/dominio/mundos/mapa.js';
import { MATS } from '../client/js/dominio/objetos/mejora.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { subjefeDe } from '../client/js/dominio/mundos/poblacion.js';
import { mapOpen } from '../client/js/dominio/mundos/progreso.js';
import { charcosFijos } from '../client/js/dominio/mundos/terreno/charcos.js';
import { NUBE_RADIO, nubesEn } from '../client/js/dominio/mundos/terreno/nubes.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { spawnMon, wakePacks, zoneInfo } from '../client/js/dominio/partida/grupos.js';
import { ataquesJefe } from '../client/js/dominio/partida/jefes-mundos.js';
import { BROTE, brotar, pasoBrotes } from '../client/js/dominio/partida/peste/brotes.js';
import { enCharco, dejarToxico, pasoToxicos } from '../client/js/dominio/partida/peste/charcos.js';
import { pasoColmenas } from '../client/js/dominio/partida/peste/colmenas.js';
import { pasoNubes } from '../client/js/dominio/partida/peste/nubes.js';
import { SEMILLA, pasoSemilla } from '../client/js/dominio/partida/peste/semilla.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const MUNDO = WORLDS.findIndex((w) => w.id === 'peste');
const [CHARCAS, RAIZ, TUNEL, NIDO, CAMARA] = [0, 1, 2, 3, 4];
const enMapa = (m, ...mas) => {
  semilla(21 + m);
  const juego = partida(jugador('tanque', { wm: [MUNDO, m] }), ...mas);
  juego.h.mons = [];
  juego.h.t = 30;
  const ir = (x, y) => [juego.P, juego.presencia[0]].forEach((o) => Object.assign(o, { x, y }));
  return { h: juego.h, P: juego.P, ir };
};
const nacer = (h, t, x, y) => {
  spawnMon(t);
  return Object.assign(h.mons[h.mons.length - 1], { x, y });
};

test('Cuenca de Peste: 5 mapas en cadena que se abren al ganar Valle Ceniza', () => {
  assert.equal(WORLDS[MUNDO].maps.length, 5);
  const abiertos = (wp) => WORLDS[MUNDO].maps.map((_, m) => mapOpen(normProf({ wp }), MUNDO, m));
  assert.deepEqual(abiertos({ ceniza: [0, 0, 0, 0, -1] }), [false, false, false, false, false]);
  assert.deepEqual(abiertos({ ceniza: [0, 0, 0, 0, 0] }), [true, false, false, false, false]);
  assert.deepEqual(abiertos({ ceniza: [0, 0, 0, 0, 0], peste: [0, 1, -1, -1, -1] }), [true, true, true, false, false]);
});

test('un perfil guardado antes de este mundo no pierde su avance', () => {
  const antes = { ceniza: [2, 1, 0, 0, 0], glaciar: [0, -1, -1, -1, -1] };
  const p = normProf({ wp: structuredClone(antes) });
  for (const k in antes) assert.deepEqual(p.wp[k], antes[k]);
});

test('cada mapa tiene su subjefe, y el último a la Larva madre', () => {
  const { maps } = WORLDS[MUNDO];
  assert.deepEqual(
    maps.map((m) => m.arena?.jefe || subjefeDe(m, 0)),
    ['Pb', 'Pv', 'Pn', 'Pr', 'Pb'],
  );
  assert.equal(subjefeDe(maps[CAMARA], 1), 'Pv');
  assert.equal(maps[CAMARA].bt, 'PL');
  for (const k of ['Pb', 'Pv', 'Pn', 'Pr', 'PL']) assert.ok(MON[k].boss, k);
});

test('los charcos dejan libre la salida y envenenan y frenan a quien los pisa', () => {
  const { h, P, ir } = enMapa(CHARCAS);
  const lista = charcosFijos(h.mid);
  assert.ok(lista.length >= 20);
  assert.ok(!enCharco(h, 1200, WH - 260));
  ir(lista[0].x, lista[0].y);
  P.psn = null;
  P.bf.inv = 0;
  pasoToxicos(h, h.pl, 0.1);
  assert.ok(P.bf.lag > 0);
  assert.ok(P.ps > 0 || P.psn, 'queda envenenado');
});

test('el charco que deja un jefe dura unos segundos y viaja a las demás pantallas', () => {
  const { h } = enMapa(CHARCAS);
  dejarToxico(h, 1200, WH - 260, 90);
  assert.ok(enCharco(h, 1200, WH - 260));
  assert.equal(snap().cq.length, 1);
  for (let t = 0; t < 8; t += 0.5) pasoToxicos(h, [], 0.5);
  assert.ok(!enCharco(h, 1200, WH - 260));
});

test('la semilla crece solo con un héroe en su círculo, y no pierde lo avanzado', () => {
  const { h, P, ir } = enMapa(RAIZ);
  const s = h.semillas[0];
  ir(s.x, s.y + SEMILLA.radio + 200);
  pasoSemilla(h, h.pl, 5);
  assert.equal(s.crece, 0);
  ir(s.x, s.y);
  pasoSemilla(h, h.pl, 5);
  const antes = s.crece;
  assert.ok(antes > 0);
  P.dead = 1;
  pasoSemilla(h, h.pl, 5);
  assert.equal(s.crece, antes);
});

test('el Verdugo de Savia no sale hasta que la semilla florece', () => {
  const { h, ir } = enMapa(RAIZ);
  h.pk = h.pk.filter((p) => p.sub && p.z === 0);
  ir(h.pk[0].x, h.pk[0].y);
  wakePacks(h, h.pl);
  assert.equal(h.pk[0].s, 0);
  h.semillas[0].crece = 1;
  assert.deepEqual(zoneInfo(h, 0), [100, 100]);
  wakePacks(h, h.pl);
  assert.ok(h.mons.some((m) => m.t === 'Pv'));
});

test('un brote cura a los monstruos cercanos y deja de hacerlo al romperse', () => {
  const { h, P } = enMapa(RAIZ);
  const b = brotar(h, 1200, WH - 700),
    herido = nacer(h, 'r', b.x + 40, b.y),
    lejos = nacer(h, 'r', b.x + BROTE.radio + 80, b.y);
  herido.hp = lejos.hp = 10;
  pasoBrotes(h, h.pl, BROTE.cada + 0.1);
  assert.ok(herido.hp > 10);
  assert.equal(lejos.hp, 10);
  killMon(b, P);
  const hp = herido.hp;
  pasoBrotes(h, h.pl, BROTE.cada + 0.1);
  assert.equal(herido.hp, hp);
});

test('las nubes se calculan igual en todas las pantallas, y dentro dañan y frenan', () => {
  const { h, P, ir } = enMapa(TUNEL);
  assert.deepEqual(nubesEn(h.mid, 40), nubesEn(h.mid, 40));
  assert.notDeepEqual(nubesEn(h.mid, 40), nubesEn(h.mid, 45));
  for (let t = 0; t < 300; t += 5)
    assert.ok(
      nubesEn(h.mid, t).every((n) => Math.hypot(n.x - 1200, n.y - (WH - 260)) > NUBE_RADIO),
      'la salida queda libre',
    );
  const n = nubesEn(h.mid, h.t)[0],
    antes = P.hp;
  ir(n.x, n.y);
  P.bf.inv = 0;
  pasoNubes(h, h.pl, 0.5);
  assert.ok(P.hp < antes && P.bf.lag > 0);
});

test('las colmenas sueltan zumbadores hasta que las rompen, y la oleada las espera', () => {
  const { h, P } = enMapa(NIDO);
  h.cam = { ola: 1, fase: 'pelea', t: 0, cola: [], r: CURM.arena.radios[0] };
  pasoColmenas(h, h.pl, 0.1);
  const colmenas = h.mons.filter((m) => m.t === 'Pc');
  assert.equal(colmenas.length, CURM.colmenas[0]);
  assert.ok(colmenas.every((c) => c.ola));
  for (let t = 0; t < 10; t++) pasoColmenas(h, h.pl, 1);
  const zumbadores = () => h.mons.filter((m) => m.t === 'z').length;
  assert.ok(zumbadores() > 0);
  colmenas.forEach((c) => killMon(c, P));
  h.mons = h.mons.filter((m) => m.hp > 0);
  const antes = zumbadores();
  for (let t = 0; t < 10; t++) pasoColmenas(h, h.pl, 1);
  assert.equal(zumbadores(), antes);
});

test('la Bomba de Bilis revienta al morir y avisa antes', () => {
  const { h, P } = enMapa(CHARCAS);
  const m = nacer(h, 'Pb', P.x + 100, P.y - 100);
  h.aw = [];
  killMon(m, P);
  assert.equal(h.aw.length, 1);
  assert.ok(h.aw[0].t >= 1);
});

test('la Larva madre se enfurece a media vida y ataca con avisos', () => {
  const { h, P } = enMapa(CAMARA);
  const m = nacer(h, 'PL', P.x, P.y - 250);
  for (let k = 0; k < 200; k++) ataquesJefe(h, m, P, h.pl, 0.1);
  assert.ok(!m.ph2);
  assert.ok(h.aw.length + h.ep.length > 0);
  m.hp = m.mh * 0.4;
  ataquesJefe(h, m, P, h.pl, 0.1);
  assert.ok(m.ph2);
});

test('la Larva madre da Corazón de brasa', () => {
  assert.equal(MATS[MON.PL.mat[0]].n, 'Corazón de brasa');
});
