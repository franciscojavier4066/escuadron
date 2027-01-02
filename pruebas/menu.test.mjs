import assert from 'node:assert/strict';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { porSegmento } from '../client/js/dominio/objetos/segmentos.js';
import { test } from 'node:test';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearEnciclopediaVM } from '../client/js/presentacion/menu/enciclopedia/viewmodel.js';
import { crearControlesVM } from '../client/js/presentacion/menu/controles/viewmodel.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';
import { crearEscuadronVM } from '../client/js/presentacion/menu/escuadron/viewmodel.js';
import { crearForjaVM } from '../client/js/presentacion/menu/forja/viewmodel.js';
import { crearHeroeVM } from '../client/js/presentacion/menu/heroe/viewmodel.js';
import { crearHerreroVM } from '../client/js/presentacion/menu/herrero/viewmodel.js';
import { crearInventarioVM } from '../client/js/presentacion/menu/inventario/viewmodel.js';
import { crearMapasVM } from '../client/js/presentacion/menu/mapas/viewmodel.js';
import { crearMochilaVM } from '../client/js/presentacion/menu/mochila/viewmodel.js';
import { crearPestanasVM } from '../client/js/presentacion/menu/pestanas/viewmodel.js';
import { crearRunasVM } from '../client/js/presentacion/menu/runas/viewmodel.js';
import { crearSalaVM } from '../client/js/presentacion/menu/sala/viewmodel.js';
import { crearTiendaVM } from '../client/js/presentacion/menu/tienda/viewmodel.js';
import { siempre } from './ayudas.mjs';

// Un perfil en memoria que cuenta cuántas veces se guardó.
function conPerfil(datos) {
  const p = normProf(datos),
    puerto = { leer: () => p, guardar: () => puerto.guardados++, guardados: 0 };
  return { p, puerto };
}
const enSala = (listos, yo = {}) => {
  const s = {
    yo: { rdy: 0, df: 0, wm: [0, 0], ...yo },
    miId: 'yo',
    listos,
    codigo: '',
    fuera: [],
    enLinea: true,
    sinSala: false,
  };
  return { leer: () => s, cambiar: (d) => Object.assign(s.yo, d), iniciarMision: (j) => (s.inicio = j), s };
};
const listo = (peer, mas = {}) => ({ peer, s: { nm: peer, rl: 'mago', df: 0, wm: [0, 0], ...mas } });

test('tienda: comprar cobra una sola vez y desactiva el botón', () => {
  const { p, puerto } = conPerfil({ gold: 1000 }),
    vm = crearTiendaVM(puerto),
    { it } = vm.estado().objetos[0];
  assert.equal(vm.comprar(it.id), `Compraste ${it.n}.`);
  assert.equal(p.gold, 1000 - it.p);
  assert.match(vm.comprar(it.id), /solo puedes tener uno/);
  assert.equal(p.gold, 1000 - it.p);
  assert.equal(puerto.guardados, 1);
  assert.deepEqual([vm.estado().objetos[0].sePuede, vm.estado().objetos[0].boton], [false, 'Ya lo tienes']);
});

test('tienda: mirar un objeto enseña lo que da y no gasta; solo «Comprar» cobra', () => {
  const { p, puerto } = conPerfil({ gold: 1000 }),
    vm = crearTiendaVM(puerto);
  vm.mirar('dcasco'); // las piezas de set no se venden
  assert.equal(vm.elegido(), null);
  vm.mirar('filo');
  const s = vm.elegido();
  assert.deepEqual([s.it.n, s.boton, s.sePuede, s.set], [ITEM.filo.n, 'Comprar', true, null]);
  assert.deepEqual(s.costo, [{ n: 'de oro', cuesta: ITEM.filo.p, tengo: 1000, alcanza: true }]);
  assert.deepEqual(s.estadisticas, [{ n: 'Ataque', valor: '+18', baja: false }]);
  vm.soltar();
  assert.deepEqual([vm.elegido(), vm.aceptarElegido(), p.gold, puerto.guardados], [null, '', 1000, 0]);
  vm.mirar('filo');
  assert.equal(vm.aceptarElegido(), `Compraste ${ITEM.filo.n}.`);
  assert.deepEqual([vm.elegido(), p.gold, p.items.filo, puerto.guardados], [null, 1000 - ITEM.filo.p, 1, 1]);
});

test('tienda: sin oro no compra ni guarda', () => {
  const { p, puerto } = conPerfil({ gold: 0 }),
    vm = crearTiendaVM(puerto);
  assert.equal(vm.comprar(vm.estado().objetos[0].it.id), '');
  assert.deepEqual([p.items, puerto.guardados], [{}, 0]);
});

test('inventario: el primer toque muestra el detalle y el segundo equipa', () => {
  const { p, puerto } = conPerfil({ items: { filo: 1, corona: 1 }, lo: [] }),
    vm = crearInventarioVM(puerto),
    otro = vm.estado().objetos[1].id;
  vm.tocar(otro);
  assert.deepEqual([vm.estado().detalle.id, p.lo], [otro, []]);
  vm.tocar(otro);
  assert.deepEqual(p.lo, [otro]);
  assert.equal(vm.estado().detalle.equipado, true);
});

test('inventario: una pieza del mismo tipo se cambia y con los espacios llenos avisa', () => {
  const { p, puerto } = conPerfil({
      slots: 3,
      items: { filo: 1, daga: 1, corona: 1, botas: 1, capa: 1 },
      lo: ['filo', 'corona', 'botas'],
    }),
    vm = crearInventarioVM(puerto);
  assert.match(vm.alternar('capa'), /espacios están llenos/);
  assert.equal(puerto.guardados, 0);
  assert.match(vm.alternar('daga'), /Solo puedes llevar un objeto de tipo arma/);
  assert.deepEqual(p.lo, ['daga', 'corona', 'botas']);
});

test('segmentos: cada objeto del juego está en uno solo y los escudos van aparte', () => {
  const grupos = porSegmento(ITEMS, (it) => it.id);
  assert.equal(
    grupos.reduce((a, g) => a + g.objetos.length, 0),
    ITEMS.length,
  );
  assert.deepEqual(
    ['egida', 'tomo', 'botas'].map((id) => grupos.find((g) => g.objetos.some((it) => it.id === id)).n),
    ['Escudos', 'Tomos y orbes', 'Botas'],
  );
});

test('inventario: al elegir un tipo salen solo los de ese tipo', () => {
  const { puerto } = conPerfil({ items: { filo: 1, botas: 1, botasg: 1, tomo: 1 }, lo: [] }),
    vm = crearInventarioVM(puerto),
    ids = () => vm.estado().objetos.map((f) => f.id);
  assert.equal(ids().length, 4);
  vm.verSegmento('botas');
  assert.deepEqual(ids().sort(), ['botas', 'botasg']);
  assert.ok(ids().includes(vm.estado().detalle.id));
  vm.verTipo('mano'); // casilla vacía: no hay escudos, pero sí un tomo
  assert.deepEqual(ids(), ['tomo']);
  vm.verSegmento('casco');
  assert.deepEqual([ids(), vm.estado().detalle, vm.estado().vacio], [[], null, false]);
});

test('tienda: el filtro muestra un solo tipo', () => {
  const vm = crearTiendaVM(conPerfil({}).puerto);
  vm.verSegmento('escudo');
  assert.deepEqual(
    vm.estado().grupos.map((g) => g.n),
    ['Escudos'],
  );
  vm.verSegmento('todo');
  assert.ok(vm.estado().grupos.length > 5);
});

test('equipo: suma solo las piezas que sirven a tu héroe y cobra los espacios', () => {
  const { p, puerto } = conPerfil({ role: 'mago', gold: 850, slots: 3, items: { filo: 1, despada: 1 }, lo: ['despada'] }),
    vm = crearEquipoVM(puerto),
    [pieza] = vm.estado().piezas;
  assert.equal(pieza.sirve, false);
  assert.deepEqual(vm.estado().totales, []);
  assert.deepEqual(vm.estado().otroEspacio, { precio: 850, sePuede: true });
  assert.equal(vm.comprarEspacio(), '');
  assert.deepEqual([p.gold, p.slots], [0, 4]);
  assert.match(vm.comprarEspacio(), /Necesitas 1105 de oro/);
  assert.deepEqual([p.gold, p.slots], [0, 4]);
});

test('forja: cobra 10 escamas y 1500 de oro por la primera pieza y avisa si faltan', () => {
  const { p, puerto } = conPerfil({ esc: 12, gold: 1800 }),
    vm = crearForjaVM(puerto),
    [a, b] = vm.estado().dragon.piezas.map((x) => x.it.id);
  assert.match(vm.forjar(a), /^Forjaste .* con 10 escamas y 1500 de oro/);
  assert.deepEqual([p.esc, p.gold, p.items[a]], [2, 300, 1]);
  assert.match(vm.forjar(b), /Te falta: 8 escamas y 1650 de oro/);
  assert.equal(vm.forjar(a), '');
  assert.equal(puerto.guardados, 1);
});

test('forja: cada pieza forjada sube 30 % la siguiente de su set, no las del otro ni las que caen', () => {
  const { p, puerto } = conPerfil({ esc: 100, pie: 10, gold: 1e5, items: { dcasco: 1 } }),
    vm = crearForjaVM(puerto),
    precios = [];
  for (const { it, yaLaTiene } of vm.estado().dragon.piezas.slice(0, 5)) {
    if (yaLaTiene) continue;
    const antes = p.gold;
    vm.forjar(it.id);
    precios.push(antes - p.gold);
  }
  assert.deepEqual(precios, [1500, 1950, 2535, 3296]);
  assert.deepEqual([p.esc, vm.estado().dragon.costo.oro, vm.estado().hielo.costo.oro], [60, 4284, 1500]);
  assert.deepEqual(normProf(JSON.parse(JSON.stringify(p))).fj, { hielo: 0, dragon: 4 });
  assert.deepEqual(normProf({ fj: { dragon: -3, otro: 9 } }).fj, { hielo: 0, dragon: 0 });
});

test('forja: mirar una pieza enseña lo que da y no gasta; solo «Forjar» cobra', () => {
  const { p, puerto } = conPerfil({ esc: 10, gold: 1500, role: 'tanque' }),
    vm = crearForjaVM(puerto);
  vm.mirar('despada');
  const s = vm.elegido();
  assert.deepEqual([s.sePuede, s.sirve, s.rol, s.set.tengo], [true, false, 'Luchador', 0]);
  assert.deepEqual(
    s.costo.map((c) => [c.cuesta, c.tengo, c.alcanza]),
    [
      [10, 10, true],
      [1500, 1500, true],
    ],
  );
  // 80 de la espada y 21 del extra de su set.
  assert.equal(s.estadisticas.find((e) => e.n === 'Ataque').valor, '+101');
  vm.soltar();
  assert.deepEqual([vm.elegido(), vm.aceptarElegido(), p.esc, p.gold, p.items, puerto.guardados], [null, '', 10, 1500, {}, 0]);
  vm.mirar('despada');
  assert.match(vm.aceptarElegido(), /^Forjaste Colmillo de dragón/);
  assert.deepEqual([vm.elegido(), p.esc, p.gold, p.items.despada, puerto.guardados], [null, 0, 0, 1, 1]);
  vm.mirar('dcasco');
  assert.deepEqual([vm.elegido().sePuede, vm.elegido().set.tengo], [false, 1]);
});

test('forja: con los materiales pero sin oro no forja ni cobra', () => {
  const { p, puerto } = conPerfil({ pie: 10, gold: 1499 }),
    vm = crearForjaVM(puerto),
    [pieza] = vm.estado().hielo.piezas;
  assert.deepEqual([pieza.sePuede, pieza.falta], [false, '1 de oro']);
  assert.match(vm.forjar(pieza.it.id), /Te falta: 1 de oro/);
  assert.deepEqual([p.pie, p.gold, p.items, puerto.guardados], [10, 1499, {}, 0]);
  p.gold = 1500;
  assert.equal(vm.estado().hielo.piezas[0].sePuede, true);
});

test('héroe: el nombre se recorta y nunca queda vacío', () => {
  const { p, puerto } = conPerfil({}),
    vm = crearHeroeVM(puerto);
  vm.escribirNombre('   ');
  vm.confirmarNombre();
  assert.equal(p.name, 'Piloto');
  vm.escribirNombre('x'.repeat(40));
  assert.equal(p.name.length, 16);
  vm.elegirHeroe('noexiste');
  assert.equal(p.role, 'luchador');
  vm.elegirRol('mago');
  assert.equal(vm.estado().roles.find((r) => r.elegido).id, 'mago');
});

test('runas: cambiar de rama reinicia las filas; repetir la misma no', () => {
  const { p, puerto } = conPerfil({ ru: { b: 1, s: [1, 1, 0, 1], f: ['fza', 'vida'] } }),
    vm = crearRunasVM(puerto);
  vm.elegirRama(1);
  assert.deepEqual(p.ru.s, [1, 1, 0, 1]);
  vm.elegirRama(2);
  assert.deepEqual(p.ru, { b: 2, s: [0, 0, 0, 0], f: ['fza', 'vida'] });
  vm.elegirRuna(3, 1);
  vm.elegirBasico(0, 'vel');
  assert.deepEqual(
    [p.ru.s, p.ru.f],
    [
      [0, 0, 0, 1],
      ['vel', 'vida'],
    ],
  );
});

test('escuadrón: solo el primero en estar listo elige e inicia', () => {
  const sala = enSala([listo('otro', { df: 2 }), listo('yo')], { rdy: 1 }),
    vm = crearEscuadronVM(sala),
    s = vm.estado();
  assert.deepEqual([s.botones.iniciar, s.dificultades[2].elegida, s.dificultades[0].sePuede], ['', true, false]);
  assert.match(s.mensaje, /Esperando a que otro inicie/);
  assert.match(s.aviso, /Rol repetido/);
  vm.iniciar();
  assert.equal(sala.s.inicio, undefined);
  sala.s.listos.shift();
  vm.iniciar();
  assert.equal(sala.s.inicio.length, 1);
});

test('escuadrón: tras la misión se ve a los compañeros y solo entra quien ya cerró su resumen', () => {
  const sala = enSala([listo('yo'), listo('beto', { mid: 'm1' })], { rdy: 1 }),
    vm = crearEscuadronVM(sala);
  sala.s.codigo = 'ABCDE';
  sala.s.fuera = [{ ...listo('caro', { rdy: 0, mid: 'm1' }), jugando: true }];
  const s = vm.estado();
  assert.deepEqual(
    s.lugares.map((l) => l && [l.listo, l.enResumen]),
    [[true, false], [true, true], [false, false], null, null],
  );
  assert.equal(s.lugares[2].heroe, 'En una misión');
  assert.match(s.mensaje, /Falta que beto cierre su resumen/);
  vm.iniciar();
  assert.deepEqual(
    sala.s.inicio.map((o) => o.peer),
    ['yo'],
  );
});

test('escuadrón: cada situación muestra un solo botón principal', () => {
  const sala = enSala([]),
    vm = crearEscuadronVM(sala),
    botones = () => vm.estado().botones;
  assert.deepEqual(botones(), { iniciar: 'Jugar solo', listo: '' });
  sala.s.fuera = [listo('yo'), listo('beto')]; // alguien más en la sala pública
  assert.deepEqual(botones(), { iniciar: 'Jugar solo', listo: 'Estoy listo' });
  sala.s.listos = [listo('beto')];
  assert.deepEqual(botones(), { iniciar: '', listo: 'Estoy listo' });
  sala.s.codigo = 'ABCDE';
  sala.s.listos = [];
  assert.deepEqual(botones(), { iniciar: '', listo: 'Estoy listo' });
  sala.s.yo.rdy = 1;
  sala.s.listos = [listo('yo')];
  assert.deepEqual(botones(), { iniciar: 'Iniciar misión', listo: 'Cancelar listo' });
});

test('escuadrón: «Jugar solo» se pone listo e inicia de una vez', () => {
  const sala = enSala([]);
  sala.cambiar = (d) => {
    Object.assign(sala.s.yo, d);
    sala.s.listos = [listo('yo')];
  };
  const vm = crearEscuadronVM(sala);
  vm.iniciar();
  assert.deepEqual([sala.s.yo.rdy, sala.s.inicio.map((o) => o.peer)], [1, ['yo']]);
});

test('pestañas: se abre una a la vez y se ignoran las que no existen', () => {
  const vm = crearPestanasVM(),
    abiertas = () =>
      vm
        .estado()
        .pestanas.filter((p) => p.abierta)
        .map((p) => p.id);
  assert.deepEqual(abiertas(), ['jugar']);
  assert.equal(vm.ir('runas'), true);
  assert.deepEqual(abiertas(), ['runas']);
  assert.deepEqual([vm.ir('runas'), vm.ir('nada')], [false, false]);
  assert.equal(vm.ir('historial'), true);
  assert.deepEqual(abiertas(), []);
});

test('runas: las recomendadas dependen del héroe y se pueden deshacer', () => {
  const mias = { b: 1, s: [1, 1, 0, 1], f: ['vel', 'vel'] },
    { p, puerto } = conPerfil({ role: 'mago', ru: mias }),
    vm = crearRunasVM(puerto);
  assert.equal(vm.estado().ramas.find((b) => b.recomendada).n, 'Arcano');
  vm.usarRecomendadas();
  assert.deepEqual([p.ru.b, vm.estado().usaRecomendadas, vm.estado().sePuedeDeshacer], [2, true, true]);
  vm.deshacer();
  assert.deepEqual([p.ru, vm.estado().sePuedeDeshacer], [mias, false]);
  assert.equal(vm.estado().activas.length, 6);
});

test('mapas: solo se abre lo ganado y al cambiar de mundo propone el mapa que falta', () => {
  const { puerto } = conPerfil({ wp: { ceniza: [2, 0, -1, -1, -1] } }),
    sala = enSala([]),
    vm = crearMapasVM({ leer: puerto.leer, leerSala: sala.leer, cambiar: sala.cambiar });
  assert.deepEqual(
    vm.estado().mapas.map((m) => m.sePuede),
    [true, true, true, false, false],
  );
  vm.elegirMundo(0);
  assert.deepEqual(sala.s.yo.wm, [0, 2]);
  assert.deepEqual(
    vm.estado().mapas[0].ganado.map((d) => !!d.c),
    [true, true, true, false],
  );
});

test('mochila: solo sale en la torre y no pasa de sus espacios ni de lo que tienes', () => {
  const { p, puerto } = conPerfil({ mat: [100, 3, 0, 0] }),
    sala = enSala([], { wm: [4, 0] }),
    vm = crearMochilaVM({ ...puerto, leerSala: sala.leer });
  assert.equal(vm.estado().visible, true);
  vm.cargar(1, 5);
  assert.equal(p.bag[1], 3);
  for (let i = 0; i < 30; i++) vm.cargar(0, 5);
  assert.deepEqual([p.bag, vm.estado().usados], [[50, 3, 0, 0], 6]);
  sala.s.yo.wm = [0, 0];
  assert.equal(vm.estado().visible, false);
});

test('mochila: avisa si el herrero no podrá mejorar nada y se llena sola', () => {
  const { p, puerto } = conPerfil({ items: { filo: 1 }, mat: [90, 0, 0, 9] }),
    sala = enSala([], { wm: [4, 0] }),
    vm = crearMochilaVM({ ...puerto, leerSala: sala.leer });
  assert.match(vm.estado().aviso.texto, /va vacía/);
  vm.cargar(3, 5); // con solo fragmentos tampoco se puede mejorar
  assert.match(vm.estado().aviso.texto, /no podrás mejorar nada sin comprarle/);
  vm.llenar();
  assert.deepEqual([p.bag, vm.estado().aviso, vm.estado().usados], [[50, 0, 0, 9], null, 6]);
  p.mat = [0, 0, 0, 9];
  assert.match(vm.estado().aviso.texto, /Te falta Núcleo de ceniza.*Coloso del vacío/);
  assert.equal(vm.estado().aviso.sePuedeLlenar, false);
  sala.s.yo.wm = [0, 0];
  assert.equal(vm.estado().aviso, null);
});

test('mochila: sin objetos, o con todos al máximo, no avisa', () => {
  const sala = enSala([], { wm: [4, 0] }),
    avisa = (datos) => crearMochilaVM({ ...conPerfil(datos).puerto, leerSala: sala.leer }).estado().aviso;
  assert.equal(avisa({ items: {} }), null);
  assert.equal(avisa({ items: { filo: 1 }, up: { filo: 9 } }), null);
});

test('herrero: dice qué falta, dónde se consigue y qué quedó fuera de la mochila', () => {
  const { puerto } = conPerfil({ gold: 100, items: { filo: 1 }, mat: [4, 0, 0, 0] }),
    vm = crearHerreroVM({ ...puerto, leerMision: () => ({ mid: 'm1', materiales: [0, 0, 0, 9] }) }),
    s = vm.estado(),
    { siguiente } = s.objetos[0];
  assert.deepEqual([siguiente.sePuede, siguiente.falta], [false, 'Te falta: Núcleo de ceniza ×1 y 50 de oro']);
  assert.deepEqual(
    siguiente.materiales.map((m) => [m.hay, m.pide, m.alcanza]),
    [
      [0, 1, false],
      [9, 1, true],
    ],
  );
  assert.deepEqual(
    s.porConseguir.map((m) => [m.i, m.guardados]),
    [[0, 4]],
  );
  assert.match(s.porConseguir[0].donde, /Coloso del vacío/);
});

test('sala: limpia el código, rechaza los cortos y sale si la sala no existe', () => {
  const s = { codigo: '', modo: 'p2p', hayRed: true, enMenu: true },
    vm = crearSalaVM({ leer: () => s, crearCodigo: () => 'NUEVA', cambiarCodigo: (c) => (s.codigo = c) });
  assert.match(vm.unirse('a-1'), /Escribe el código/);
  assert.equal(vm.unirse(' ab-c12 '), '');
  assert.deepEqual([s.codigo, vm.estado().pantalla], ['ABC12', 'dentro']);
  assert.match(vm.problema('sin-ruta'), /no logran conectarse/);
  assert.equal(s.codigo, 'ABC12');
  assert.match(vm.problema('sin-sala'), /No encontré esa sala/);
  assert.deepEqual([s.codigo, vm.estado().pantalla], ['', 'fuera']);
  assert.equal(vm.problema(null), '');
});

test('herrero: gasta primero lo de la misión y al fallar baja un nivel', () => {
  const { p, puerto } = conPerfil({ gold: 5000, items: { filo: 1 }, up: { filo: 2 }, mat: [5, 0, 0, 5], bag: [5, 0, 0, 5] }),
    vm = crearHerreroVM({ ...puerto, leerMision: () => ({ mid: 'm1', materiales: [2, 0, 0, 2] }) });
  assert.deepEqual(
    vm.estado().materiales.map((m) => m.hay),
    [7, 0, 0, 7],
  );
  siempre(0);
  assert.deepEqual(vm.mejorar('filo'), { exito: true, nivel: 3 });
  assert.deepEqual([p.gold, p.mat, vm.gastado('m1')], [4500, [4, 0, 0, 5], [2, 0, 0, 2]]);
  vm.revelar();
  siempre(0.99);
  assert.equal(vm.mejorar('filo'), null); // +4 pide cristales de escarcha y no hay
  assert.deepEqual(vm.gastado('otra'), [0, 0, 0, 0]);
});

test('herrero: la casilla muestra qué sube, qué no cambia y qué pasa si falla', () => {
  const { puerto } = conPerfil({ gold: 5000, items: { filo: { q: 2, sd: 7 }, coraza: 1 }, up: { filo: 2 } }),
    vm = crearHerreroVM({ ...puerto, leerMision: () => ({ mid: 'm1', materiales: [9, 0, 0, 9] }) });
  assert.equal(vm.estado().elegido, null);
  assert.equal(vm.poner('daga'), false, 'no lo tiene');
  vm.poner('filo');
  const { cambios, siFalla } = vm.estado().elegido,
    ataque = cambios.find((c) => c.n === 'Ataque');
  assert.deepEqual([ataque.cambia, ataque.diferencia, siFalla], [true, '+1.3', 1]); // 7 % de los 18 de base
  assert.ok(cambios.some((c) => !c.cambia)); // los extras de la calidad
  vm.poner('coraza'); // la primera mejora nunca falla y el peso no crece
  const coraza = vm.estado().elegido;
  assert.deepEqual([coraza.siFalla, coraza.cambios.find((c) => c.n === 'Vel. de movimiento').cambia], [null, false]);
  vm.quitar();
  assert.equal(vm.estado().elegido, null);
});

test('herrero: cobra al empezar, no dice el resultado hasta el final y cerrar no cambia la suerte', () => {
  const { p, puerto } = conPerfil({ gold: 5000, items: { filo: 1, coraza: 1 }, up: { filo: 2 } }),
    vm = crearHerreroVM({ ...puerto, leerMision: () => ({ mid: 'm1', materiales: [9, 0, 0, 9] }) });
  vm.poner('filo');
  siempre(0.99);
  vm.mejorar('filo');
  assert.deepEqual([p.gold, p.up.filo, vm.estado().fase, vm.estado().resultado], [4500, 1, 'forjando', null]);
  assert.deepEqual([vm.mejorar('filo'), vm.poner('coraza'), vm.quitar()], [null, false, false]);
  vm.revelar();
  const { exito, antes, nivel } = vm.estado().resultado;
  assert.deepEqual([exito, antes, nivel], [false, 2, 1]);
  vm.seguir();
  assert.deepEqual([vm.estado().fase, vm.estado().elegido.nivel], ['elegir', 1]);
  siempre(0);
  vm.mejorar('filo');
  vm.abrir(); // cerró la ventana a media forja y volvió
  assert.deepEqual([vm.estado().fase, vm.estado().elegido, p.up.filo], ['elegir', null, 2]);
  assert.match(vm.estado().mensaje, /Éxito.*\+2/);
});

test('controles: solo la primera vez pide seguir con el tutorial', () => {
  const { p, puerto } = conPerfil({}),
    vm = crearControlesVM(puerto);
  vm.abrir(true);
  assert.equal(vm.elegir('teclado').eraPrimeraVez, true);
  vm.abrir(false);
  assert.equal(vm.estado().titulo, 'Controles');
  assert.equal(vm.elegir('raton').eraPrimeraVez, false);
  assert.equal(p.ctl, 'raton');
});

test('controles: quien es nuevo empieza con el básico en automático y quien ya eligió conserva lo suyo', () => {
  const de = (p) => normProf(p).auto;
  assert.equal(de({}), 1);
  assert.equal(de({ auto: 0 }), 1); // guardado antes de elegir controles
  assert.equal(de({ ctl: 'raton', auto: 0 }), 0);
  assert.equal(de({ ctl: 'teclado', auto: 'x' }), 1);
});

test('controles: sin haber elegido salen marcados Teclado y el básico automático, y seguir así lo guarda', () => {
  const { p, puerto } = conPerfil(normProf({ items: { filo: 1 } })), // un perfil guardado que nunca eligió
    vm = crearControlesVM(puerto),
    marcados = () =>
      vm
        .estado()
        .modos.filter((m) => m.elegido)
        .map((m) => m.id);
  vm.abrir(true);
  assert.deepEqual([marcados(), vm.estado().automatico.prendido, p.ctl], [['teclado'], true, undefined]);
  assert.equal(vm.elegir('').eraPrimeraVez, true);
  assert.deepEqual([p.ctl, p.auto], ['teclado', 1]);
  vm.elegir('raton');
  assert.deepEqual(marcados(), ['raton']);
});

test('controles: el básico automático se prende y se apaga sin cambiar lo demás', () => {
  const { p, puerto } = conPerfil({ ctl: 'teclado' }),
    vm = crearControlesVM(puerto);
  assert.equal(vm.estado().automatico.prendido, false);
  assert.match(vm.alternarAuto(), /básico.*prendido/);
  assert.deepEqual([vm.estado().automatico.prendido, p.auto, p.ctl, puerto.guardados], [true, 1, 'teclado', 1]);
  assert.match(vm.alternarAuto(), /apagado/);
  assert.equal(p.auto, 0);
});

test('enciclopedia: recuerda la última pestaña', () => {
  const { puerto } = conPerfil({ items: { filo: 1 } }),
    vm = crearEnciclopediaVM({ leer: puerto.leer, leerCombinaciones: () => [] });
  vm.abrir('mon');
  vm.abrir();
  assert.equal(vm.estado().abierta, 'mon');
  assert.deepEqual([vm.estado().tiene('filo'), vm.estado().tiene('daga')], [true, false]);
});
