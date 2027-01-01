import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RECETAS } from '../client/js/dominio/partida/evoluciones-catalogo.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { SVE, SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { svPara } from '../client/js/dominio/partida/pasivas.js';
import { RASTREADOR, crearRastreador, puedeCombinar, seCombinaCon } from '../client/js/dominio/partida/refuerzos/rastreador.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { crearEleccionVM } from '../client/js/presentacion/hud/eleccion/viewmodel.js';
import { librarPaneles } from '../client/js/presentacion/dibujo/librar-paneles.js';
import { jugador, partida } from './ayudas.mjs';

const N = (id) => SVP.findIndex((s) => s.id === id);
const pasivas = (niveles, mas = {}) => ({
  niveles: Object.entries(niveles).map(([id, l]) => [N(id), l]),
  evoluciones: [],
  supremas: [],
  espacios: 4,
  ...mas,
});
const suelo = (dr, ht2 = 0, mas = {}) => ({ mid: 'a', ht2, dr, pl: [[], []], ...mas });
const ver = (r, G, nivel = 1) => r({ G, yo: 0, nivel, x: 0, y: 0 });

test('cada nivel de la flecha dura más y en el V cubre todo lo que un «?» espera', () => {
  RASTREADOR.dura.reduce((a, b) => (assert.ok(b > a), b));
  const { h, P } = partida(jugador('mago'));
  svPara(P, P.x, P.y);
  assert.ok(RASTREADOR.dura[5] >= h.dr.at(-1).life);
});

test('señala un «?» de verdad solo a su dueño y solo con la pasiva', () => {
  const { h } = partida(jugador('mago', { pas: [[N('rastreador'), 1]] }), jugador('tanque'));
  h.dr = [];
  svPara(h.pl[0], h.pl[0].x + 300, h.pl[0].y);
  const G = JSON.parse(JSON.stringify(snap()));
  const de = (yo, nivel) => crearRastreador()({ G, yo, nivel, x: 0, y: 0 }).map((c) => c.tipo);
  assert.deepEqual([de(0, 1), de(1, 1), de(0, 0)], [['?'], [], []]);
});

test('primero las pasivas, luego objetos y mejoras; el oro nunca', () => {
  const G = suelo([
    [1, 'g', 5, 0, 9, -1],
    [2, 'h', 10, 0, 0, -1],
    [3, 'i', 50, 0, 0, 0],
    [4, '?', 900, 0, 0, 0],
    [5, '?', 300, 0, 0, 0],
    [6, '?', 20, 0, 0, 1],
  ]);
  assert.deepEqual(
    ver(crearRastreador(), G).map((c) => [c.tipo, c.d]),
    [
      ['?', 300],
      ['?', 900],
      ['i', 50],
      ['h', 10],
    ],
  );
  // Lo de un compañero que se fue lo puede recoger cualquiera.
  G.pl[1][15] = 1;
  assert.equal(ver(crearRastreador(), G)[0].d, 20);
});

test('se apaga al pasar su tiempo, la pausa no lo gasta y otra misión empieza de cero', () => {
  const r = crearRastreador(),
    dr = [[1, '?', 100, 0, 0, 0]];
  assert.equal(ver(r, suelo(dr, 50))[0].queda, 12);
  assert.equal(ver(r, suelo(dr, 50))[0].queda, 12);
  assert.equal(ver(r, suelo(dr, 61)).length, 1);
  assert.equal(ver(r, suelo(dr, 62)).length, 0);
  assert.equal(ver(r, suelo(dr, 62), 2).length, 1);
  assert.equal(ver(r, suelo(dr, 70, { mid: 'b' })).length, 1);
});

test('dice qué combina con lo que llevas, por cualquiera de sus recetas', () => {
  for (const E of SVE) {
    assert.equal(seCombinaCon(pasivas({ [SVP[E.a].id]: 1 }), E.b), E.a);
    assert.equal(seCombinaCon(pasivas({ [SVP[E.b].id]: 1 }), E.a), E.b);
  }
  assert.equal(seCombinaCon(pasivas({ bola: 1 }), N('iman')), null);
  // Ya unida en una combinación o en una evolución: no sirve para otra.
  const peste = SVE.findIndex((E) => E.id === 'peste');
  assert.equal(seCombinaCon(pasivas({ bola: 3, rastro: 3 }, { evoluciones: [peste] }), N('cuchillas')), null);
  const r = RECETAS.findIndex((R) => R.a === N('bola') && R.b === N('estrella'));
  assert.ok(r >= 0);
  assert.equal(seCombinaCon(pasivas({ bola: 3, estrella: 3 }, { supremas: [r] }), N('cuchillas')), null);
});

test('«puede combinar» solo si esa pasiva todavía puede salir', () => {
  assert.equal(puedeCombinar(pasivas({ rastreador: 1, iman: 1 })), false);
  assert.equal(puedeCombinar(pasivas({ rastreador: 1, bola: 1 })), true);
  assert.equal(puedeCombinar(pasivas({ rastreador: 1, bola: 3, iman: 1, luz: 1 })), false); // sin espacio para la otra
  assert.equal(puedeCombinar(pasivas({ rastreador: 1, bola: 3, rastro: 2, luz: 1 })), true);
});

test('al elegir, avisa la pareja solo con la pasiva y nunca dice qué sale', () => {
  const opciones = (niveles) =>
    crearEleccionVM({
      leer: () => ({ ...pasivas(niveles), oferta: [N('rastro'), N('iman')], turno: 1, tiempo: 0 }),
      enviar() {},
    }).estado().opciones;
  assert.deepEqual(
    opciones({ rastreador: 1, bola: 1 }).map((o) => o.combina),
    ['Bola de fuego', ''],
  );
  assert.equal(opciones({ bola: 1 })[0].combina, '');
  const texto = JSON.stringify(opciones({ rastreador: 1, bola: 1 }));
  for (const E of SVE) assert.ok(!texto.includes(E.n));
});

test('comprada, empieza con ella y el resumen la lleva a la pantalla', () => {
  partida(jugador('mago', { pas: [[N('rastreador'), 5]] }));
  assert.deepEqual(leerJugador(snap().pl[0]).pasivas.niveles, [[N('rastreador'), 5]]);
});

test('celular: al esquivar el equipo, la flecha no queda bajo la ayuda', () => {
  const caja = (left, top, right, bottom) => ({ left, top, right, bottom, width: right - left, height: bottom - top });
  const p = librarPaneles({ x: 50, y: 156 }, [caja(323, 78, 731, 208), caja(12, 77, 314, 116)], 1184, 440);
  assert.ok(p.y > 208 + 50, JSON.stringify(p));
});
