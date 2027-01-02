import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UPC } from '../client/js/dominio/objetos/mejora.js';
import { PRECIO_MATERIAL } from '../client/js/dominio/objetos/precios.js';
import { compraAlHerrero } from '../client/js/dominio/perfil/compra-herrero.js';
import { mejorar, sinGastar } from '../client/js/dominio/perfil/herrero.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearHerreroVM } from '../client/js/presentacion/menu/herrero/viewmodel.js';
import { siempre } from './ayudas.mjs';

const [NUCLEO, , , FRAGMENTO] = PRECIO_MATERIAL;
// Un objeto en +1: subirlo a +2 tiene 90 % y pide 300 de oro, 2 núcleos y 1 fragmento.
function enLaTorre(materiales, datos = {}) {
  const p = normProf({ gold: 5000, items: { filo: 1 }, up: { filo: 1 }, ...datos }),
    vm = crearHerreroVM({ leer: () => p, guardar() {}, leerMision: () => ({ mid: 'm1', oro: 0, materiales, desgaste: {} }) });
  vm.poner('filo');
  return { p, vm };
}

test('compra: cobra solo lo que falta y baja 10 puntos en todos los niveles', () => {
  const sinNada = { oro: 0, materiales: [0, 0, 0, 0] };
  const baja = UPC.slice(1).map(([p, g, m, f]) => compraAlHerrero({ p, g, m: [m, [3, f]] }, sinNada).costo.p);
  assert.deepEqual(baja, [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]);
});

test('herrero: ofrece lo que falta y, al aceptar, muestra el precio y la suerte nuevos sin cobrar', () => {
  const { p, vm } = enLaTorre([1, 0, 0, 9]),
    { siguiente } = vm.estado().elegido;
  assert.deepEqual([siguiente.sePuede, siguiente.exito, siguiente.comprado], [false, 90, false]);
  assert.deepEqual([siguiente.compra.oro, siguiente.compra.antes, siguiente.compra.exito], [NUCLEO, 90, 80]);
  assert.equal(vm.mejorar('filo'), null, 'sin aceptar la compra no se mejora');
  vm.comprar();
  const con = vm.estado().elegido.siguiente;
  assert.deepEqual([con.sePuede, con.exito, con.oro.pide, p.gold], [true, 80, 300 + NUCLEO, 5000]);
  vm.comprar(false);
  assert.equal(vm.estado().elegido.siguiente.exito, 90);
});

test('herrero: con 0.85 de azar la mejora normal sale y la comprada falla; cobra oro y lo que sí tenía', () => {
  const { p, vm } = enLaTorre([1, 0, 0, 0]);
  vm.comprar();
  siempre(0.85);
  assert.deepEqual(vm.mejorar('filo'), { exito: false, nivel: 0 });
  assert.deepEqual([p.gold, vm.gastado('m1'), p.mat], [5000 - 300 - NUCLEO - FRAGMENTO, [1, 0, 0, 0], [0, 0, 0, 0]]);
  const otro = enLaTorre([2, 0, 0, 1]);
  otro.vm.comprar(); // no le falta nada: no hay compra ni baja de suerte
  assert.equal(otro.vm.estado().elegido.siguiente.compra, null);
  assert.equal(otro.vm.mejorar('filo').exito, true);
});

test('herrero: la compra vale para una sola mejora y se olvida al cambiar la casilla', () => {
  const { vm } = enLaTorre([0, 0, 0, 0], { items: { filo: 1, coraza: 1 } });
  vm.comprar();
  siempre(0);
  vm.mejorar('filo');
  vm.revelar();
  vm.seguir();
  assert.equal(vm.estado().elegido.siguiente.comprado, false);
  vm.comprar();
  vm.poner('coraza');
  assert.equal(vm.estado().elegido.siguiente.comprado, false);
  vm.comprar(); // +1 no falla nunca, salvo si le compras
  const { siguiente, siFalla } = vm.estado().elegido;
  assert.deepEqual([siguiente.exito, siFalla], [90, 0]);
});

test('herrero: si no alcanza el oro dice cuánto falta y no cobra; las piedras también compran', () => {
  const { p, vm } = enLaTorre([0, 0, 0, 9], { gold: 1000, gm: { fu: 1 } });
  assert.equal(vm.estado().elegido.siguiente.compra.falta, 300 + 2 * NUCLEO - 1000);
  assert.equal(mejorar(p, 'filo', sinGastar(), { oro: 0, materiales: [0, 0, 0, 9] }, true), null);
  assert.equal(p.gold, 1000);
  vm.poner('guardada:fu');
  vm.comprar();
  siempre(0);
  assert.equal(vm.mejorar('guardada:fu').nivel, 1);
  assert.equal(p.gold, 1000 - 150 - NUCLEO);
});
