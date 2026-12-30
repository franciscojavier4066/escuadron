import assert from 'node:assert/strict';
import { test } from 'node:test';
import { costoReparar } from '../client/js/dominio/perfil/efectividad.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { crearHerreroVM } from '../client/js/presentacion/menu/herrero/viewmodel.js';
import { siempre } from './ayudas.mjs';

// El caso de Francisco: 18 de oro guardado y 5371 ganados en la torre.
function enLaTorre(datos = {}, oro = 5371) {
  const p = normProf({ gold: 18, items: { filo: 1 }, up: { filo: 2 }, ...datos }),
    m = { mision: { mid: 'm1', oro, materiales: [9, 0, 0, 9], desgaste: {} } },
    vm = crearHerreroVM({ leer: () => p, guardar() {}, leerMision: () => m.mision });
  return { p, m, vm };
}
function terminar(p, vm, resultado, oro = 5371) {
  const st = [];
  st[8] = oro;
  const g = { wd: 0, mp: 0, df: 0, pl: [st] };
  return cobrarMision(p, {
    g,
    st,
    resultado,
    heroe: 'mago',
    gastados: vm.gastado('m1'),
    oroGastado: vm.oroGastado('m1'),
    ahora: 1,
    fecha: '',
  });
}

test('herrero: cuenta el oro de la misión, lo gasta primero y no lo entrega otra vez al terminar', () => {
  const { p, vm } = enLaTorre();
  assert.deepEqual(vm.estado().oro, { total: 5389, guardado: 18, deLaMision: 5371 });
  assert.equal(vm.estado().objetos[0].siguiente.sePuede, true);
  siempre(0);
  assert.equal(vm.mejorar('filo').exito, true);
  assert.deepEqual([p.gold, vm.oroGastado('m1'), vm.estado().oro.total], [18, 500, 4889]);
  assert.equal(vm.oroGastado('otra'), 0);
  p.ach = new Proxy({}, { get: () => 1 }); // sin premios de logros
  const cobro = terminar(p, vm, 'Victoria');
  assert.deepEqual([cobro.oroGanado, cobro.oroGastado, p.gold], [4871, 500, 4889]);
});

test('herrero: si el oro de la misión no alcanza, completa con el guardado', () => {
  const { p, vm } = enLaTorre({ gold: 450 }, 100);
  siempre(0);
  vm.mejorar('filo');
  assert.deepEqual([p.gold, vm.oroGastado('m1'), vm.estado().oro.total], [50, 100, 50]);
});

test('herrero: si no alcanza ni con los dos, no cobra nada', () => {
  const { p, vm } = enLaTorre({}, 481);
  assert.match(vm.estado().objetos[0].siguiente.falta, /1 de oro/);
  assert.equal(vm.mejorar('filo'), null);
  assert.deepEqual([p.gold, vm.oroGastado('m1')], [18, 0]);
});

test('herrero: también repara con el oro de la misión', () => {
  const { p, m, vm } = enLaTorre({ gold: 0, dur: { filo: 0 } }),
    costo = costoReparar(p, 'filo');
  m.mision.oro = costo; // justo lo que cuesta
  assert.equal(vm.estado().objetos[0].reparar.falta, 0);
  assert.equal(vm.reparar('filo'), true);
  assert.deepEqual([p.gold, vm.oroGastado('m1'), vm.estado().oro.total, p.dur], [0, costo, 0, {}]);
});

test('herrero: con la misión ya cobrada solo queda el oro del perfil', () => {
  const { p, m, vm } = enLaTorre();
  siempre(0);
  vm.mejorar('filo');
  p.ach = new Proxy({}, { get: () => 1 });
  terminar(p, vm, 'Victoria');
  m.mision = null; // así responde la vista cuando la misión terminó
  assert.deepEqual(vm.estado().oro, { total: 4889, guardado: 4889, deLaMision: 0 });
});
