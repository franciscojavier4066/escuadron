import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WW } from '../client/js/dominio/comun/constantes.js';
import { WH, ZH } from '../client/js/dominio/mundos/mapa.js';
import { alcanzable, tocaRoca } from '../client/js/dominio/mundos/obstaculos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { SELLOS } from '../client/js/dominio/mundos/sellos.js';
import { topeDemonios } from '../client/js/dominio/partida/asedio.js';
import { esEnjambre } from '../client/js/dominio/partida/enjambre.js';
import { pasoMonstruos } from '../client/js/dominio/partida/monstruos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { infoSellos, pasoSellos, ponerSellos, sellosPuestos } from '../client/js/dominio/partida/sellos.js';
import { towerTick } from '../client/js/dominio/partida/torre.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const PISO = 4,
  wm = [WORLDS.findIndex((w) => w.id === 'abismo'), 0];
function piso(...roles) {
  semilla(7);
  const juego = partida(...roles.map((rl) => jugador(rl, { wm }))),
    { h } = juego;
  h.t = 60;
  h.mons = [];
  h.gz = PISO;
  h.pl.forEach((P, i) => Object.assign(P, { x: WW / 2 + i * 60, y: WH - PISO * ZH - ZH / 2, hp: 1e6 }));
  ponerSellos(h, PISO);
  return juego;
}
const ir = (P, q) => Object.assign(P, { x: q.x, y: q.y });
const paso = (h, s = 0.05) => {
  let listo = false;
  for (let t = 0; t < s; t += 0.05)
    listo =
      pasoSellos(
        h,
        h.pl.filter((P) => !P.dead),
        0.05,
      ) || listo;
  return listo;
};

test('los sellos y el altar quedan libres, alcanzables y lejos entre sí', () => {
  for (let n = 0; n < 40; n++) {
    const { h } = piso('mago');
    h.mid = 'sellos' + n;
    ponerSellos(h, PISO);
    const { altar, lista } = h.sellos;
    for (const q of [altar, ...lista]) assert.ok(!tocaRoca(q.x, q.y, 20, h.mid) && alcanzable(q.x, q.y, h.mid), h.mid);
    for (const s of lista) assert.ok(Math.hypot(s.x - altar.x, s.y - altar.y) > 650);
  }
});

test('se recoge uno a la vez, se lleva al altar y con todos termina', () => {
  const { h, P } = piso('mago');
  h.mons = [];
  const { altar, lista } = h.sellos;
  lista.forEach((s, i) => {
    ir(P, s);
    assert.equal(paso(h), false);
    assert.equal(s.P, P);
    assert.equal(infoSellos(h)[2][i][2], 0);
    P.x += 200;
    paso(h);
    assert.equal(s.x, P.x);
    ir(P, altar);
    assert.equal(paso(h, 1), false);
    assert.ok(!s.listo && infoSellos(h)[2][i][3] > 30);
    const fin = paso(h, 1.2);
    assert.equal(fin, i === 2);
    assert.ok(s.listo && !s.P);
  });
  assert.equal(h.sellos, null);
});

test('quien ya lleva uno no recoge otro', () => {
  const { h, P } = piso('mago');
  const [a, b] = h.sellos.lista;
  ir(P, a);
  paso(h);
  ir(P, b);
  paso(h);
  assert.equal(b.P, null);
});

test('mientras se carga, muchos demonios rodean y van contra el portador', () => {
  const { h } = piso('mago', 'tanque');
  const [A, B] = h.pl;
  paso(h, 3);
  assert.equal(h.mons.length, 0);
  ir(A, h.sellos.lista[0]);
  paso(h, 10);
  const D = h.mons.filter(esEnjambre);
  assert.equal(D.length, topeDemonios(h) + SELLOS.acoso.tope[0] + SELLOS.acoso.tope[1] * 2);
  assert.ok(D.some((m) => m.x < A.x) && D.some((m) => m.x > A.x));
  assert.ok(D.every((m) => m.tp === A));
  D[0].taunt = 3;
  D[0].tp = B;
  paso(h);
  assert.equal(D[0].tp, B);
  const vida = A.hp;
  for (let i = 0; i < 100; i++) pasoMonstruos(h, h.pl, 0.05);
  assert.ok(A.hp < vida);
});

test('si cae el portador, el sello queda en el suelo y otro lo recoge', () => {
  const { h } = piso('mago', 'tanque');
  const [A, B] = h.pl,
    s = h.sellos.lista[0];
  ir(A, s);
  paso(h);
  A.x += 300;
  paso(h);
  A.dead = 1;
  paso(h);
  assert.equal(s.P, null);
  assert.ok(Math.hypot(s.x - A.x, s.y - A.y) < 120);
  ir(B, s);
  paso(h);
  assert.equal(s.P, B);
});

test('el piso 5 los usa, los cuenta en la pantalla y abre el paso al terminar', () => {
  const { h, P } = piso('mago');
  h.sellos = null;
  h.tw = { z: -1 };
  towerTick(h, [P], 0.05);
  assert.equal(h.sellos.lista.length, 3);
  const { altar, lista } = h.sellos;
  for (const [i, s] of lista.entries()) {
    ir(P, s);
    towerTick(h, [P], 0.05);
    assert.equal(snap().tw[2], i);
    ir(P, altar);
    for (let k = 0; k < 39; k++) towerTick(h, [P], 0.05);
    if (i === 2) break;
    towerTick(h, [P], 0.05);
    towerTick(h, [P], 0.05);
    assert.equal(sellosPuestos(h), i + 1);
  }
  for (let k = 0; k < 3; k++) towerTick(h, [P], 0.05);
  assert.equal(h.gz, PISO + 1);
  assert.equal(snap().se, null);
});

test('hay más sellos que jugadores, y salir del altar antes de tiempo reinicia la cuenta', () => {
  assert.equal(piso('mago').h.sellos.lista.length, 3);
  assert.equal(piso('mago', 'tanque', 'soporte', 'sable', 'kael').h.sellos.lista.length, 7);
  const { h, P } = piso('mago'),
    s = h.sellos.lista[0],
    { altar } = h.sellos;
  ir(P, s);
  paso(h);
  ir(P, altar);
  paso(h, 1.5);
  P.y += 300;
  paso(h);
  assert.equal(s.puesto, 0);
  assert.equal(s.P, P);
});
