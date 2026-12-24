import assert from 'node:assert/strict';
import { test } from 'node:test';
import { svI, svPick } from '../client/js/dominio/partida/pasivas.js';
import { SVE, SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearCombinacionesVM } from '../client/js/presentacion/hud/combinaciones/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const crear = (comb = []) => {
  const guardados = [];
  const vm = crearCombinacionesVM({ leer: () => comb, guardar: (c) => guardados.push((comb = c)) });
  return { vm, guardados };
};

test('al principio todo está oculto y el estado no revela ningún nombre', () => {
  const { vm } = crear();
  const s = vm.estado();
  assert.deepEqual([s.descubiertas, s.total], [0, SVE.length]);
  const texto = JSON.stringify(s.filas);
  for (const x of [...SVE, ...SVP]) assert.ok(!texto.includes(x.n));
});

test('llevar dos pasivas a nivel III descubre solo su combinación y se guarda una vez', () => {
  semilla(3);
  const { P } = partida(jugador('mago'));
  svI(P);
  P.sv = { 2: 3, 3: 2 };
  const { vm, guardados } = crear();
  assert.deepEqual(vm.observar(snap().pl[0][38][1]), []);
  P.so = [3];
  svPick(P, 0);
  const evos = snap().pl[0][38][1];
  assert.deepEqual(vm.observar(evos), ['Tormenta glacial']);
  assert.deepEqual(vm.observar(evos), []);
  assert.deepEqual(guardados, [['glacial']]);
  const s = vm.estado();
  assert.equal(s.descubiertas, 1);
  assert.deepEqual([s.filas[1].na, s.filas[1].nb], ['Fragmento de hielo', 'Chispa loca']);
});

test('el perfil conserva lo descubierto y descarta datos inválidos', () => {
  assert.deepEqual(normProf({}).comb, []);
  assert.deepEqual(normProf({ comb: 'x' }).comb, []);
  assert.deepEqual(normProf({ comb: ['solar', 'peste', 'peste', 'nada', 7] }).comb, ['peste', 'solar']);
});

test('datos raros de la red no rompen el diccionario', () => {
  const { vm, guardados } = crear();
  for (const x of [undefined, null, 0, [99], [-1]]) assert.deepEqual(vm.observar(x), []);
  assert.equal(guardados.length, 0);
});
