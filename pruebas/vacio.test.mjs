import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURM, WH, ZN, mapOf } from '../client/js/dominio/mundos/mapa.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { subjefeDe } from '../client/js/dominio/mundos/poblacion.js';
import { mapOpen } from '../client/js/dominio/mundos/progreso.js';
import { centroArena } from '../client/js/dominio/mundos/terreno/arena.js';
import { FISURA } from '../client/js/dominio/mundos/terreno/fisuras.js';
import { enGrieta, grietas } from '../client/js/dominio/mundos/terreno/grietas.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { wakePacks, zoneInfo } from '../client/js/dominio/partida/grupos.js';
import { pasoProyectiles } from '../client/js/dominio/partida/proyectiles.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { pasoAgua } from '../client/js/dominio/partida/terreno/agua.js';
import { losaEn, franjas, esFragil, lugarLosa } from '../client/js/dominio/mundos/terreno/losas.js';
import { pasoAnillos } from '../client/js/dominio/partida/vacio/anillos.js';
import { pasoFisuras } from '../client/js/dominio/partida/vacio/fisuras.js';
import { pasoGrietas } from '../client/js/dominio/partida/vacio/grietas.js';
import { dejarVacio, pasoVacios } from '../client/js/dominio/partida/vacio/zonas.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const MUNDO = WORLDS.findIndex((w) => w.id === 'vacio');
const [BORDE, FISURAS, PASILLO, ANILLO, NUCLEO] = [0, 1, 2, 3, 4];
const enMapa = (m, ...mas) => {
  semilla(41 + m);
  const juego = partida(jugador('tanque', { wm: [MUNDO, m] }), ...mas);
  juego.h.mons = [];
  juego.h.ep = [];
  juego.P.bf.inv = 0;
  const ir = (x, y) => [juego.P, juego.presencia[0]].forEach((o) => Object.assign(o, { x, y }));
  return { h: juego.h, P: juego.P, S: juego.S, ir };
};

test('Grieta del Vacío se abre al ganar toda la Cumbre de Tormenta', () => {
  assert.equal(WORLDS[MUNDO].maps.length, 5);
  assert.equal(WORLDS[WORLDS[MUNDO].req].id, 'tormenta');
  const todo = [0, 0, 0, 0, 0],
    abre = (tormenta) => mapOpen(normProf({ wp: { ceniza: todo, peste: todo, tormenta } }), MUNDO, 0);
  assert.ok(!abre([0, 0, 0, 0, -1]));
  assert.ok(abre(todo));
});

test('cada mapa tiene su subjefe, y el último al Devorador del vacío', () => {
  const { maps } = WORLDS[MUNDO];
  assert.deepEqual(
    maps.map((m) => m.arena?.jefe || subjefeDe(m, 0)),
    ['Vf', 'Va', 'Ve', 'Vs', 'Vf'],
  );
  assert.equal(maps[NUCLEO].bt, 'VD');
  for (const k of ['Vf', 'Va', 'Ve', 'Vs', 'VD']) assert.ok(MON[k].boss, k);
});

test('las grietas dejan libre la salida, no cierran el paso y no tocan rocas', () => {
  const { h } = enMapa(BORDE);
  const lista = grietas(h.mid);
  assert.equal(lista.length, CURM.grietas.porZona * ZN);
  assert.ok(!enGrieta(h.mid, 1200, WH - 260));
  for (const g of lista) {
    const xs = g.map((p) => p.x);
    assert.ok(Math.max(...xs) - Math.min(...xs) < 700, 'se puede rodear');
    for (const p of g) assert.ok(mapOf(h.mid).every((o) => Math.hypot(o.x - p.x, o.y - p.y) > o.r));
  }
});

test('ninguna partida se queda con menos grietas de las que pide el mapa', () => {
  enMapa(BORDE);
  for (let n = 0; n < 1500; n++) assert.equal(grietas('mx' + n).length, CURM.grietas.porZona * ZN, 'mx' + n);
});

test('cruzar una grieta rompe el escudo y hiere; con el destello no pasa nada', () => {
  const { h, P, ir } = enMapa(BORDE);
  const p = grietas(h.mid)[0][2];
  ir(p.x, p.y);
  P.sh = 200;
  P.j = 1;
  pasoGrietas(h, h.pl, 0.1);
  assert.equal(P.sh, 200);
  P.j = 0;
  const hp = P.hp;
  pasoGrietas(h, h.pl, 0.1);
  assert.equal(P.sh, 0);
  assert.ok(P.hp < hp);
  P.sh = 200;
  pasoGrietas(h, h.pl, 0.1);
  assert.equal(P.sh, 200, 'no corta en cada paso');
});

test('una fisura jala a quien esté en su aro y deja de hacerlo al romperse', () => {
  const { h, P, ir } = enMapa(FISURAS);
  h.t = 30;
  pasoFisuras(h, h.pl);
  const [f] = h.fisuras[0];
  ir(f.x + 200, f.y);
  const jalones = () => (h.sev || []).filter((e) => e[1] === 'xe');
  h.sev = [];
  h.t += FISURA.cada;
  pasoFisuras(h, h.pl);
  assert.equal(jalones().length, 1);
  assert.ok(jalones()[0][5] < 0, 'hacia el centro');
  h.fisuras[0].forEach((m) => killMon(m, P));
  h.sev = [];
  h.t += FISURA.cada;
  pasoFisuras(h, h.pl);
  assert.equal(jalones().length, 0);
});

test('la Ancla Nula sale solo cuando ya no quedan fisuras, y siempre se ven', () => {
  const { h, P, ir } = enMapa(FISURAS);
  h.t = 30;
  h.mons = Array.from({ length: 34 }, (_, i) => ({ id: 900 + i, t: 'r', x: 100, y: 100, hp: 5, mh: 5, r: 16 }));
  pasoFisuras(h, h.pl);
  assert.equal(snap().m.filter((m) => m[1] === 'Vg').length, CURM.fisuras);
  h.mons = h.mons.filter((m) => m.t === 'Vg');
  h.pk = h.pk.filter((p) => p.sub && p.z === 0);
  ir(h.pk[0].x, h.pk[0].y);
  h.fisuras[0].slice(1).forEach((m) => killMon(m, P));
  assert.deepEqual(zoneInfo(h, 0), [2, 3]);
  wakePacks(h, h.pl);
  assert.equal(h.pk[0].s, 0);
  killMon(h.fisuras[0][0], P);
  wakePacks(h, h.pl);
  assert.ok(h.mons.some((m) => m.t === 'Va'));
});

test('el set de Hielo protege del agua, pero no del hueco del Vacío', () => {
  const { h, P, ir } = enMapa(PASILLO);
  const f = franjas()[0] + 60;
  let i = 0;
  for (let x = 60; x < 2400; x += 120) if (esFragil(h.mid, losaEn(x, f))) i = losaEn(x, f);
  h.ls = new Map([[i, { rota: 1, t: 5 }]]);
  const c = lugarLosa(i);
  ir(c.x, c.y);
  P.hset = 10;
  const hp = P.hp;
  pasoAgua(h, P, 0.1);
  assert.ok(P.hp < hp);
});

test('el anillo sale de la orilla con un hueco y su daño es verdadero', () => {
  const { h, P, S, ir } = enMapa(ANILLO);
  const c = centroArena(),
    A = CURM.anillos;
  h.cam = { ola: 1, fase: 'pelea', t: 0, cola: [], r: 1000 };
  h.t = A.cada * 3 - 0.05;
  pasoAnillos(h);
  assert.equal(h.ep.length, 0);
  h.t += 0.1;
  pasoAnillos(h);
  assert.equal(h.ep.length, A.balas - A.hueco);
  assert.ok(h.ep.length <= 24, 'caben en lo que manda la red');
  for (const p of h.ep) assert.ok(Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - 970) < 1);
  ir(h.ep[0].x, h.ep[0].y);
  P.sh = P.tsh = 0;
  P.egc = 1e9; // sin la reducción del Tanque
  const hp = P.hp;
  pasoProyectiles(h, h.pl, 0.01);
  assert.ok(Math.abs(hp - P.hp - S.maxhp * A.dano) <= 1);
});

test('en el descanso no salen anillos', () => {
  const { h } = enMapa(ANILLO);
  h.cam = { ola: 1, fase: 'descansa', t: 3, cola: [], r: 1000 };
  h.t = CURM.anillos.cada * 3 - 0.05;
  pasoAnillos(h);
  h.t += 0.1;
  pasoAnillos(h);
  assert.equal(h.ep.length, 0);
});

test('las zonas de vacío hieren, frenan, viajan a las demás pantallas y se cierran solas', () => {
  const { h, P } = enMapa(NUCLEO);
  dejarVacio(h, P.x, P.y, 80);
  assert.equal(snap().vz.length, 1);
  const hp = P.hp;
  pasoVacios(h, h.pl, 0.1);
  assert.ok(P.hp < hp && P.bf.lag > 0);
  for (let t = 0; t < 8; t += 0.5) pasoVacios(h, [], 0.5);
  assert.equal(snap().vz.length, 0);
});
