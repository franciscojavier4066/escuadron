import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURM, WH, mapOf } from '../client/js/dominio/mundos/mapa.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { subjefeDe } from '../client/js/dominio/mundos/poblacion.js';
import { mapOpen } from '../client/js/dominio/mundos/progreso.js';
import { centroArena } from '../client/js/dominio/mundos/terreno/arena.js';
import { pararrayos, pulsoEn } from '../client/js/dominio/mundos/terreno/pararrayos.js';
import { descargaEn } from '../client/js/dominio/mundos/terreno/rayos.js';
import { vientoEn } from '../client/js/dominio/mundos/terreno/viento.js';
import { dmgMon } from '../client/js/dominio/partida/dano.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { ataquesJefe } from '../client/js/dominio/partida/jefes-mundos.js';
import { pasoAreas } from '../client/js/dominio/partida/proyectiles.js';
import { pasoCanon } from '../client/js/dominio/partida/tormenta/canon.js';
import { pasoPararrayos } from '../client/js/dominio/partida/tormenta/pararrayos.js';
import { pasoRayos } from '../client/js/dominio/partida/tormenta/rayos.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const MUNDO = WORLDS.findIndex((w) => w.id === 'tormenta');
const [CRESTA, VALLE, CANON, CICLON, PINACULO] = [0, 1, 2, 3, 4];
const enMapa = (m, ...mas) => {
  semilla(31 + m);
  const juego = partida(jugador('tanque', { wm: [MUNDO, m] }), ...mas);
  juego.h.mons = [];
  juego.h.aw = [];
  juego.P.bf.inv = 0;
  const ir = (x, y) => [juego.P, juego.presencia[0]].forEach((o) => Object.assign(o, { x, y }));
  return { h: juego.h, P: juego.P, S: juego.S, ir };
};
// Corre `fn` desde el segundo `t0` hasta `t1` como lo hace la partida.
const correr = (h, t0, t1, fn) => {
  const dt = 1 / 20;
  for (h.t = t0; h.t < t1; h.t += dt) fn(h, h.pl, dt);
};

test('Cumbre de Tormenta se abre al ganar toda la Cuenca de Peste', () => {
  assert.equal(WORLDS[MUNDO].maps.length, 5);
  assert.equal(WORLDS[WORLDS[MUNDO].req].id, 'peste');
  const abre = (peste) => mapOpen(normProf({ wp: { ceniza: [0, 0, 0, 0, 0], peste } }), MUNDO, 0);
  assert.ok(!abre([0, 0, 0, 0, -1]));
  assert.ok(abre([0, 0, 0, 0, 0]));
});

test('cada mapa tiene su subjefe, y el último al Heraldo del trueno', () => {
  const { maps } = WORLDS[MUNDO];
  assert.deepEqual(
    maps.map((m) => m.arena?.jefe || subjefeDe(m, 0)),
    ['Tp', 'Ts', 'Ta', 'To', 'Tp'],
  );
  assert.equal(maps[PINACULO].bt, 'TH');
  for (const k of ['Tp', 'Ts', 'Ta', 'To', 'TH']) assert.ok(MON[k].boss, k);
});

test('las torres no tocan rocas y dejan libre la salida', () => {
  const { h } = enMapa(CRESTA);
  const torres = pararrayos(h.mid);
  assert.equal(torres.length, 9);
  for (const t of torres) {
    assert.ok(Math.hypot(t.x - 1200, t.y - (WH - 260)) > CURM.pararrayos.radio);
    assert.ok(mapOf(h.mid).every((o) => Math.hypot(o.x - t.x, o.y - t.y) > o.r));
  }
});

test('ninguna partida se queda con menos torres de las que pide el mapa, y sus círculos no se tocan', () => {
  enMapa(CRESTA);
  for (let n = 0; n < 1500; n++) {
    const torres = pararrayos('mx' + n);
    assert.equal(torres.length, 9, 'mx' + n);
    for (const a of torres)
      for (const b of torres) assert.ok(a === b || Math.hypot(a.x - b.x, a.y - b.y) > 2 * CURM.pararrayos.radio, 'mx' + n);
  }
});

test('el pulso de una torre avisa, y quita vida y energía solo dentro del círculo', () => {
  const { h, P, ir } = enMapa(CRESTA);
  const torre = pararrayos(h.mid)[0],
    pulso = 30 + pulsoEn(torre, 30).falta;
  assert.ok(pulsoEn(torre, pulso - 0.2).carga > 0.8);
  assert.equal(pulsoEn(torre, pulso - CURM.pararrayos.aviso - 0.1).carga, 0);
  ir(torre.x + CURM.pararrayos.radio + 40, torre.y);
  const [hp, en] = [P.hp, P.en];
  correr(h, pulso - 0.3, pulso + 0.3, pasoPararrayos);
  assert.deepEqual([P.hp, P.en], [hp, en]);
  ir(torre.x + 50, torre.y);
  correr(h, pulso - 0.3, pulso + 0.3, pasoPararrayos);
  assert.ok(P.hp < hp && P.en < en);
});

test('la descarga marca un rayo sobre el héroe, pero no si está pegado a una roca', () => {
  const { h, ir } = enMapa(VALLE);
  const inicio = CURM.rayos.cada * 2;
  assert.ok(!descargaEn(5).activa, 'la partida empieza en calma');
  ir(1200, WH - 260);
  correr(h, inicio + 0.01, inicio + 3, pasoRayos);
  assert.ok(h.aw.length >= 1);
  assert.ok(h.aw.every((a) => a.t >= 1 && a.rayo));
  h.aw = [];
  const roca = mapOf(h.mid)[0];
  ir(roca.x + roca.r + 20, roca.y);
  correr(h, inicio + 0.01, inicio + 3, pasoRayos);
  assert.equal(h.aw.length, 0);
});

test('un rayo que alcanza al héroe le quita vida y energía', () => {
  const { h, P, ir } = enMapa(VALLE);
  const inicio = CURM.rayos.cada * 2;
  ir(1200, WH - 260);
  correr(h, inicio + 0.01, inicio + 1.6, pasoRayos);
  const [hp, en] = [P.hp, P.en];
  pasoAreas(h, h.pl, 1.2);
  assert.ok(P.hp < hp && P.en < en);
});

test('en el Ojo del Ciclón los rayos caen cerca del centro y nunca en el descanso', () => {
  const { h } = enMapa(CICLON);
  const c = centroArena(),
    inicio = CURM.rayos.cada * 3;
  h.cam = { ola: 1, fase: 'descansa', t: 1, cola: [], r: 1000 };
  correr(h, inicio + 0.01, inicio + 2, pasoRayos);
  assert.equal(h.aw.length, 0);
  h.cam.fase = 'pelea';
  correr(h, inicio + 0.01, inicio + 2, pasoRayos);
  assert.ok(h.aw.length >= 3);
  assert.ok(h.aw.every((a) => Math.hypot(a.x - c.x, a.y - c.y) <= 330));
});

test('en el Cañón, las rocas solo dan descargas mientras sopla el viento', () => {
  const { h, P, ir } = enMapa(CANON);
  const roca = mapOf(h.mid)[0],
    sopla = CURM.viento.cada * 2 + 1,
    calma = CURM.viento.cada * 2 + CURM.viento.dura + 1;
  assert.ok(vientoEn(h.mid, sopla).activa && !vientoEn(h.mid, calma).activa);
  ir(roca.x + roca.r + 16, roca.y);
  const hp = P.hp;
  correr(h, calma, calma + 1, pasoCanon);
  assert.equal(P.hp, hp);
  correr(h, sopla, sopla + 1, pasoCanon);
  assert.ok(P.hp < hp);
});

test('el Heraldo del trueno se eleva: arriba no recibe daño y al bajar avisa su golpe', () => {
  const { h, P, S } = enMapa(PINACULO);
  spawnMon('TH');
  const m = Object.assign(h.mons[h.mons.length - 1], { x: P.x, y: P.y - 250 });
  for (let k = 0; k < 400 && !(m.fly > 0); k++) ataquesJefe(h, m, P, h.pl, 0.05);
  assert.ok(m.fly > 0, 'se eleva');
  const hp = m.hp;
  dmgMon(m, 500, P, S);
  assert.equal(m.hp, hp);
  h.aw = [];
  for (let k = 0; k < 100 && m.fly > 0; k++) ataquesJefe(h, m, P, h.pl, 0.05);
  assert.ok(h.aw.some((a) => a.rayo) && h.aw.some((a) => a.x === m.x && a.y === m.y && a.t >= 0.9));
  dmgMon(m, 500, P, S);
  assert.ok(m.hp < hp);
});
