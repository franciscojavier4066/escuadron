import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ITEM } from '../client/js/dominio/objetos/catalogo.js';
import { GEMLV, GK, SOCK, piedra } from '../client/js/dominio/objetos/piedras.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { pasoJugador } from '../client/js/dominio/partida/jugadores.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { SIN_HUECO, colocarPiedra, exitoAlColocar, huecoDe } from '../client/js/dominio/perfil/piedras.js';
import { crearAvisoPiedraVM } from '../client/js/presentacion/menu/aviso-piedra/viewmodel.js';
import { crearHerreroVM } from '../client/js/presentacion/menu/herrero/viewmodel.js';
import { crearPiedrasVM } from '../client/js/presentacion/menu/piedras/viewmodel.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

function con(datos) {
  const p = normProf({ gold: 5000, items: { filo: 1, coraza: 1, botas: 1 }, ...datos }),
    puerto = { leer: () => p, guardar() {} };
  return { p, puerto, aviso: crearAvisoPiedraVM(puerto), seccion: crearPiedrasVM(puerto) };
}
const enLaTorre = (puerto) =>
  crearHerreroVM({ ...puerto, leerMision: () => ({ mid: 'm1', oro: 0, materiales: [9, 9, 9, 40], desgaste: {} }) });

test('piedras: cada nivel suma 1 % a su efecto y 0.1 % a la energía por segundo; no hay +10', () => {
  for (const k of GK) {
    const suma = k === 'en' ? 0.001 : 0.01;
    for (let u = 1; u <= 9; u++) assert.ok(Math.abs(piedra(k + u).da - piedra(k).da - suma * u) < 1e-9, k + u);
  }
  assert.deepEqual([piedra('fu3').n, piedra('fu3').d], ['Piedra de furia +3', '+11 % de daño']);
  for (const malo of ['fu10', 'fu0', 'xx', '', null, undefined, 'fu-1']) assert.equal(piedra(malo), null);
});

test('piedras: las guardadas y puestas de antes se conservan, y lo inválido se descarta', () => {
  const { p } = con({
    gm: { fu: 2, vi3: 1, xx: 4, en4: 0 },
    sk: { filo: 've', coraza: 'rf9', botas: 'fu' },
    suc: { filo: 1, varita: 1 },
  });
  assert.deepEqual(p.gm, { rf: 0, ve: 0, fu: 2, vi: 0, vi3: 1, en: 0 });
  assert.deepEqual([p.sk, p.suc], [{ filo: 've', coraza: 'rf9' }, {}]);
  const otra = normProf(JSON.parse(JSON.stringify({ ...p, sk: {}, suc: { filo: 1 } })));
  assert.deepEqual(otra.suc, { filo: 1 });
});

test('piedras: cancelar no cambia nada; aceptar sale bien por debajo de 80 %', () => {
  const { p, aviso } = con({ gm: { fu: 1 } }),
    antes = JSON.stringify(p);
  assert.equal(aviso.preguntar('colocar', 'filo', 'fu'), true);
  const s = aviso.estado();
  assert.deepEqual([s.riesgo.exito, s.riesgo.falla], [80, 20]);
  assert.match(s.riesgo.siFalla, /800 de oro/);
  aviso.cancelar();
  assert.deepEqual([JSON.stringify(p), aviso.estado(), aviso.aceptar()], [antes, null, null]);
  aviso.preguntar('colocar', 'filo', 'fu');
  siempre(0.79);
  assert.deepEqual(aviso.aceptar(), { exito: true });
  assert.deepEqual([p.gm.fu, p.sk, p.suc, p.gold], [0, { filo: 'fu' }, {}, 5000]);
  assert.equal(aviso.aceptar(), null, 'un segundo toque no repite');
  assert.equal(aviso.estado().fase, 'resultado');
});

test('piedras: si falla se pierde, el objeto sigue y el hueco no acepta otra hasta limpiarlo por 800', () => {
  const { p, aviso } = con({ gm: { fu: 2 }, gold: 799 });
  aviso.preguntar('colocar', 'filo', 'fu');
  siempre(0.8);
  assert.deepEqual(aviso.aceptar(), { exito: false });
  assert.deepEqual([p.gm.fu, p.sk, p.suc, p.items.filo], [1, {}, { filo: 1 }, 1]);
  assert.equal(aviso.preguntar('colocar', 'filo', 'fu'), false);
  assert.equal(
    colocarPiedra(p, 'filo', 'fu', () => 0),
    null,
  );
  aviso.preguntar('limpiar', 'filo');
  assert.deepEqual([aviso.estado().falta, aviso.aceptar(), p.gold], [1, null, 799]);
  p.gold = 800;
  assert.match(aviso.aceptar().mensaje, /800 de oro/);
  assert.deepEqual([p.gold, p.suc, aviso.preguntar('colocar', 'filo', 'fu')], [0, {}, true]);
});

test('piedras: sacarla cuesta 400; 30 % sale con su nivel y si no se rompe, con el hueco libre', () => {
  const { p, aviso } = con({ sk: { filo: 'vi4' }, gold: 399 });
  aviso.preguntar('quitar', 'filo');
  assert.deepEqual([aviso.estado().precio, aviso.estado().falta, aviso.aceptar()], [400, 1, null]);
  p.gold = 1000;
  assert.deepEqual([aviso.estado().riesgo.exito, aviso.estado().riesgo.falla], [30, 70]);
  siempre(0.29);
  assert.deepEqual(aviso.aceptar(), { exito: true });
  assert.deepEqual([p.gold, p.sk, p.gm.vi4, aviso.aceptar()], [600, {}, 1, null]);
  p.sk.filo = 'vi4';
  aviso.preguntar('quitar', 'filo');
  siempre(0.3);
  assert.deepEqual(aviso.aceptar(), { exito: false });
  assert.match(aviso.estado().texto, /Perdiste Piedra de vida \+4/);
  assert.deepEqual([p.gold, p.sk, p.suc, p.gm.vi4], [200, {}, {}, 1], 'la rota no vuelve');
});

test('piedras: cada tipo de pieza que ya tiene piedra baja 5 % la suerte, puesta o no', () => {
  const { p, aviso } = con({
    gm: { fu: 1 },
    items: { filo: 1, daga: 1, coraza: 1, capa: 1, egida: 1 },
    lo: [],
    sk: { daga: 've', coraza: 'rf', capa: 'vi' },
  });
  assert.equal(exitoAlColocar(p, 'egida'), 65);
  assert.equal(exitoAlColocar(p, 'filo'), 70, 'otra arma no cuenta: solo se lleva una');
  aviso.preguntar('colocar', 'egida', 'fu');
  assert.deepEqual([aviso.estado().riesgo.exito, aviso.estado().riesgo.falla], [65, 35]);
  assert.match(aviso.estado().texto, /otros 3 tipos/);
  siempre(0.65);
  assert.equal(aviso.aceptar().exito, false);
  const todas = Object.fromEntries(
      ['hcasco', 'harmadura', 'hbotas', 'hcapa', 'hcinto', 'hguantes', 'hanillo', 'hamuleto', 'hmaza'].map((id) => [id, 'fu']),
    ),
    lleno = normProf({ items: { ...todas, hescudo: 1 }, hue: todas, sk: todas });
  assert.equal(exitoAlColocar(lleno, 'hescudo'), 35, 'la décima');
});

test('sets: a cada pieza sin hueco se le abre uno con oro, y el siguiente del mismo set cuesta 30 % más', () => {
  assert.equal(SIN_HUECO.length + Object.keys(SOCK).filter((id) => ITEM[id].set).length, 28);
  const { p, aviso, seccion } = con({
    gold: 3449,
    gm: { fu: 1 },
    items: { hescudo: 1, hcasco: 1, dbotas: 1, darmadura: 1, botas: 1 },
  });
  assert.deepEqual(
    ['darmadura', 'botas'].map((id) => huecoDe(p, id)?.estado),
    ['libre', undefined],
  );
  assert.equal(aviso.preguntar('colocar', 'hescudo', 'fu'), false, 'cerrado no acepta piedra');
  assert.deepEqual(seccion.tocarObjeto('hescudo').pregunta.slice(0, 2), ['abrir', 'hescudo']);
  aviso.preguntar('abrir', 'hescudo');
  assert.deepEqual([aviso.estado().precio, aviso.estado().falta], [1500, 0]);
  assert.match(aviso.aceptar().mensaje, /Escudo de hielo por 1500 de oro/);
  assert.deepEqual([p.gold, p.hue, aviso.preguntar('abrir', 'hescudo')], [1949, { hescudo: 1 }, false]);
  assert.deepEqual([huecoDe(p, 'hcasco').precio, huecoDe(p, 'dbotas').precio], [1950, 1500]);
  aviso.preguntar('abrir', 'hcasco');
  assert.deepEqual([aviso.estado().falta, aviso.aceptar(), p.gold], [1, null, 1949]);
  aviso.preguntar('colocar', 'hescudo', 'fu');
  siempre(0.1);
  assert.equal(aviso.aceptar().exito, true);
  const otra = normProf(JSON.parse(JSON.stringify({ ...p, suc: { hcasco: 1 } })));
  assert.deepEqual([otra.hue, otra.sk, otra.suc], [{ hescudo: 1 }, { hescudo: 'fu' }, {}]);
  assert.deepEqual(normProf({ items: { hescudo: 1, botas: 1 }, hue: { botas: 1, hcasco: 1 }, sk: { hescudo: 'fu' } }).sk, {});
});

test('sección de piedras: muestra tus objetos con hueco y pide elegir antes la piedra', () => {
  const { p, seccion } = con({ gm: { fu: 1, fu2: 1 }, lo: ['coraza'], sk: { coraza: 'rf' } }),
    s = seccion.estado();
  assert.deepEqual(
    s.objetos.map((f) => [f.id, f.hueco.estado]),
    [
      ['coraza', 'puesta'],
      ['filo', 'libre'],
    ],
  );
  assert.deepEqual([s.guardadas.map((g) => g.codigo), s.sinTener.length, s.total], [['fu', 'fu2'], 4, 2]);
  assert.match(seccion.tocarObjeto('filo').mensaje, /Primero toca la piedra/);
  assert.deepEqual(seccion.tocarObjeto('coraza').pregunta.slice(0, 2), ['quitar', 'coraza']);
  seccion.elegir('fu2');
  assert.deepEqual(seccion.tocarObjeto('filo').pregunta, ['colocar', 'filo', 'fu2']);
  p.gm.fu2 = 0;
  assert.equal(seccion.estado().elegida, null);
});

test('herrero: mejora una piedra guardada pero no una puesta, cobra como un objeto y al fallar baja uno', () => {
  const { p, puerto } = con({ gm: { fu: 2, en2: 1 }, sk: { filo: 'en2' } }),
    vm = enLaTorre(puerto);
  assert.deepEqual(
    vm.estado().piedras.map((x) => [x.ref, x.nivel, x.siguiente.exito]),
    [
      ['guardada:fu', 0, 100],
      ['guardada:en2', 2, 80],
    ],
  );
  vm.poner('guardada:fu');
  assert.deepEqual(
    vm.estado().elegido.cambios.map((c) => [c.n, c.antes, c.despues, c.diferencia]),
    [['Daño', '8 %', '9 %', '+1 %']],
  );
  siempre(0.5);
  assert.equal(vm.mejorar('guardada:fu').exito, true);
  assert.deepEqual([p.gm.fu, p.gm.fu1, p.gold], [1, 1, 4850]);
  vm.revelar();
  assert.deepEqual([vm.estado().resultado.n, vm.estado().resultado.nivel], ['Piedra de furia', 1]);
  vm.seguir();
  assert.equal(vm.estado().elegido.ref, 'guardada:fu1', 'sigue en la casilla');
  assert.deepEqual([vm.poner('puesta:filo'), vm.mejorar('puesta:filo'), vm.estado().hayPuestas], [false, null, true]);
  vm.poner('guardada:en2');
  siempre(0.99);
  assert.equal(vm.mejorar('guardada:en2').exito, false);
  assert.deepEqual([p.sk.filo, p.gm.en1, p.gm.en2, p.gold], ['en2', 1, undefined, 4350]);
  vm.revelar();
  assert.equal(vm.estado().resultado.cambios[0].diferencia, '-0.1 %');
});

test('herrero: una piedra en +9 ya no sube y una que no tienes no se puede poner', () => {
  const { puerto } = con({ gm: { ve9: 1 } }),
    vm = enLaTorre(puerto);
  assert.equal(vm.poner('guardada:fu'), false);
  vm.poner('guardada:ve9');
  assert.deepEqual([vm.estado().elegido.siguiente, vm.mejorar('guardada:ve9')], [null, null]);
});

test('partida: el nivel de la piedra viaja con el objeto y se suma con las demás', () => {
  semilla(1);
  const ataque = (lg) => {
    const { h, P } = partida(jugador('luchador', { lo: ['filo', 'coraza'], lg }));
    P.lvl = GEMLV;
    pasoJugador(h, P, 0.1);
    return pstats(P).atk;
  };
  const base = ataque(['', '']);
  for (const [lg, da] of [
    [['fu', ''], 0.08],
    [['fu9', ''], 0.17],
    [['fu9', 'fu1'], 0.26],
    [['fu99', ''], 0],
  ])
    assert.ok(Math.abs(ataque(lg) / base - 1 - da) < 1e-9, lg.join());
  assert.ok(Object.keys(SOCK).every((id) => ITEM[id]));
});
