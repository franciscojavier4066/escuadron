import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KIND } from '../client/js/dominio/objetos/equipo.js';
import { fuerzaDePieza, fuerzaDelHeroe, fuerzaDeRayos, rayosEquipo } from '../client/js/dominio/objetos/rayos.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import {
  CUADROS,
  LADO_RAYOS,
  ORILLA,
  RAYOS,
  TIPOS_CON_RAYOS,
  trazosDeRayos,
} from '../client/js/presentacion/graficos/rayos/trazos.js';
import { crearBolsaVM } from '../client/js/presentacion/hud/inventario/viewmodel.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';

test('rayos: nada hasta +6 y cada vez más de +7 a +9', () => {
  assert.deepEqual([0, 6, 7, 8, 9, 99, undefined].map(fuerzaDeRayos), [0, 0, 1, 2, 3, 3, 0]);
});

test('rayos: la piedra que lleva la pieza también cuenta', () => {
  assert.equal(fuerzaDePieza(0, 'fu9'), 3);
  assert.equal(fuerzaDePieza(8, 'fu7'), 2);
  assert.equal(fuerzaDePieza(0, 'fu'), 0);
});

test('rayos: salen de lo que viaja por la sala, también de anillos, y solo de lo que cabe en la misión', () => {
  const lo = ['anillo', 'filo', 'capa'],
    lq = [
      [0, 0, 7],
      [0, 0, 2],
      [0, 0, 9, 100],
    ],
    lg = ['', 'vi8', ''];
  const todos = rayosEquipo(lo, lq, lg);
  assert.deepEqual(todos, [
    { tipo: 'anillo', fuerza: 1 },
    { tipo: 'arma', fuerza: 2 },
    { tipo: 'capa', fuerza: 3 },
  ]);
  assert.equal(fuerzaDelHeroe(todos), 3);
  assert.equal(fuerzaDelHeroe(rayosEquipo(lo, lq, lg, 2)), 2);
});

test('rayos: aguanta lo que mande mal otro jugador', () => {
  for (const [lo, lq, lg] of [
    [undefined, undefined, undefined],
    ['filo', 3, 9],
    [['filo', null, '__proto__'], [null], [{}]],
    [['filo'], [[0, 0, 'x']], [null]],
  ])
    assert.deepEqual(rayosEquipo(lo, lq, lg), []);
});

test('rayos: cada tipo de pieza tiene de dónde salir y ningún trazo se corta en la orilla', () => {
  for (const tipo of new Set(Object.values(KIND))) assert.ok(TIPOS_CON_RAYOS.includes(tipo), tipo);
  for (const tipo of TIPOS_CON_RAYOS)
    for (let c = 0; c < CUADROS; c++)
      for (const [x, y] of trazosDeRayos([tipo], 3, c).flat())
        assert.ok(Math.min(x, y) > -ORILLA && Math.max(x, y) < LADO_RAYOS - ORILLA);
});

test('rayos: pocos en +7 y muchos en +9, que nunca se apagan', () => {
  const porCuadro = (fuerza) => Array.from({ length: CUADROS }, (_, c) => trazosDeRayos(['arma'], fuerza, c).length);
  assert.ok(Math.max(...porCuadro(1)) <= 1);
  assert.ok(Math.min(...porCuadro(3)) >= 5);
  assert.ok(RAYOS[1].cuantos < RAYOS[2].cuantos && RAYOS[2].cuantos < RAYOS[3].cuantos);
});

test('pantallas: Equipo e inventario de la partida dan los rayos del héroe y de cada casilla', () => {
  const p = normProf({
      role: 'mago',
      slots: 4,
      items: { filo: 1, capa: 1, casco: 1 },
      lo: ['filo', 'capa'],
      up: { filo: 9 },
      sk: { capa: 'vi7' },
    }),
    leer = () => p,
    rayos = [
      { tipo: 'arma', fuerza: 3 },
      { tipo: 'capa', fuerza: 1 },
    ],
    mision = { nivel: 1, botin: [], heroe: 'mago', piezas: 8 };
  for (const s of [crearEquipoVM({ leer, guardar() {} }).estado(), crearBolsaVM({ leer, leerMision: () => mision }).estado()]) {
    assert.deepEqual(s.rayos, rayos);
    assert.equal(s.casillas.find((c) => c.k === 'arma').rayos, 3);
    assert.equal(s.casillas.find((c) => c.k === 'capa').rayos, 1);
  }
});
