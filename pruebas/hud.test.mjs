import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { icode } from '../client/js/dominio/objetos/calidad.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { vistaBarra } from '../client/js/presentacion/hud/barra/viewmodel.js';
import { descripcionHabilidad } from '../client/js/presentacion/hud/descripcion/viewmodel.js';
import { crearEleccionVM } from '../client/js/presentacion/hud/eleccion/viewmodel.js';
import { oroPorRepetido } from '../client/js/dominio/objetos/precios.js';
import { crearBolsaVM } from '../client/js/presentacion/hud/inventario/viewmodel.js';
import { crearTiendaPartidaVM } from '../client/js/presentacion/hud/tienda/viewmodel.js';
import { vistaResumen } from '../client/js/presentacion/resumen/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const indice = (id) => ITEMS.findIndex((it) => it.id === id);
function mision(preparar = () => {}, ...jugadores) {
  semilla(5);
  const { h, P } = partida(...(jugadores.length ? jugadores : [jugador('mago')]));
  preparar(P, h);
  return snap();
}
const barra = (G, mas = {}) =>
  vistaBarra({
    G,
    idx: 0,
    heroe: { y: 6000, cds: { q: 0, w: 0, e: 0, r: 0 }, jcd: 0, hech: ['destello', ''], hcd: {}, ...mas },
    yo: { rl: 'mago', lo: ['filo'] },
    recarga: () => 10,
  });

test('barra: al empezar solo se puede aprender una básica', () => {
  const v = barra(mision());
  assert.equal(v.nivel, 1);
  assert.deepEqual(
    v.habilidades.map((a) => a.sePuedeSubir),
    [true, true, true, false],
  );
  assert.equal(v.habilidades[3].texto, 'Nv 6');
  assert.equal(v.habilidades[0].botonSubir, '▲ Aprender');
  assert.match(v.objetivo, /^Zona 1\/\d · Explora la zona/);
});

test('barra: el botón dice «Subir» en una habilidad que ya tiene', () => {
  const [q, w] = barra(mision((P) => Object.assign(P, { lvl: 3, rk: [1, 0, 0, 0] }))).habilidades;
  assert.deepEqual([q.sePuedeSubir, q.botonSubir, w.botonSubir], [true, '▲ Subir', '▲ Aprender']);
});

test('barra: muestra recargas, efectos y poción activa', () => {
  const G = mision((P) => Object.assign(P, { rk: [1, 0, 0, 0], hot: 2, psn: 3, vs: 2, pot: [1, 0, 0] })),
    v = barra(G, { cds: { q: 4.2, w: 0, e: 0, r: 0 } }),
    [q] = v.habilidades;
  assert.deepEqual([Math.round(q.recarga), q.texto, q.rango], [42, 5, 1]);
  assert.deepEqual(
    v.efectos.map((e) => e.id),
    ['veneno', 'curacion'],
  );
  assert.equal(v.pociones[0].lleno, 50);
  assert.deepEqual(
    v.pociones.map((p) => p.apagada),
    [false, true, true],
  );
});

test('barra: una combinación ocupa dos espacios de pasivas', () => {
  const G = mision((P) => Object.assign(P, { sv: { 2: 3, 3: 3, 6: 1 }, se: [1] })),
    { evoluciones, sueltas, libres } = barra(G).pasivas;
  assert.deepEqual([evoluciones.length, sueltas.map((s) => s.i), libres], [1, [6], 1]);
});

test('elegir pasiva: solo lo que ya se ve, una vez, y vuelve a salir con otra oferta aunque sea igual', () => {
  let p;
  const ofrecer = (oferta, turno, tiempo = 0) =>
    (p = { niveles: [[1, 2]], evoluciones: [], supremas: [], oferta, tiempo, turno });
  const enviados = [],
    vm = crearEleccionVM({ leer: () => p, enviar: (n) => enviados.push(n) });
  ofrecer([1, 4, 6], 1);
  assert.equal(vm.elegir(0), false);
  const s = vm.estado();
  assert.deepEqual([s.segundos, s.opciones.map((o) => o.nota)], [0, ['Nivel 3', 'Nueva', 'Nueva']]);
  assert.equal(vm.elegir(5), false);
  assert.equal(vm.elegir(1), true);
  assert.equal(vm.elegir(1), false);
  assert.equal(vm.estado(), null);
  ofrecer([1, 4, 6], 2, 4.2);
  assert.deepEqual([vm.estado().opciones[0].i, vm.estado().segundos], [1, 5]);
  assert.deepEqual(enviados, [1]);
});

test('tienda de la partida: respeta los espacios de la dificultad y el nivel de cada poción', () => {
  const p = normProf({ slots: 10, items: { filo: 1 }, lo: [] }),
    m = { oro: 1000, nivel: 1, pociones: [3, 0, 0], dificultad: 0 },
    vm = crearTiendaPartidaVM({ leer: () => p, guardar() {}, leerMision: () => m, pedirPocion() {} });
  assert.equal(vm.estado().espacios, 8);
  assert.deepEqual(
    vm.estado().pociones.map((x) => x.sePuede),
    [false, false, false],
  );
  m.pociones = [2, 0, 0];
  assert.equal(vm.estado().pociones[0].sePuede, true);
  vm.alternar('filo');
  assert.deepEqual(p.lo, ['filo']);
});

test('inventario de la partida: distingue nuevo, mejor y repetido', () => {
  const p = normProf({ items: { filo: 1 } }),
    i = indice('filo'),
    c = indice('corona'),
    botin = [icode(i, 0, 0), icode(i, 2, 7), icode(c, 0, 0), icode(c, 0, 0)],
    s = crearBolsaVM({ leer: () => p, leerMision: () => ({ nivel: 3, botin, heroe: 'mago' }) }).estado();
  assert.deepEqual(
    s.botin.map((b) => b.nota.split(' · ')[1]),
    [`+${oroPorRepetido(ITEMS[i])} oro`, 'Mejor', 'Nuevo', `+${oroPorRepetido(ITEMS[c])} oro`],
  );
  assert.equal(s.libres, 12);
});

test('descripción: el destello cambia con el modo de control', () => {
  assert.match(
    descripcionHabilidad({ heroe: 'mago', k: 'd', hechizo: 'destello', teclado: true }).texto,
    /hacia donde caminas\./,
  );
  assert.match(descripcionHabilidad({ heroe: 'mago', k: 'r', teclado: true }).nota, /desde nivel 6$/);
});

const cobrar = (p, G, resultado, gastados = [0, 0, 0, 0]) =>
  cobrarMision(p, { g: G, st: G.pl[0], resultado, heroe: 'mago', gastados, ahora: 1, fecha: 'hoy' });

test('recompensas: al ganar todo el oro y se abre el siguiente mapa', () => {
  const p = normProf({ gold: 0 }),
    G = mision((P) => Object.assign(P, { gold: 101, found: [icode(indice('filo'), 2, 7)], mat: [3, 0, 0, 0] })),
    cobro = cobrar(p, G, 'Victoria', [1, 0, 0, 0]);
  assert.equal(cobro.oroGanado, 101);
  assert.ok(cobro.abierto);
  assert.deepEqual([p.items.filo, p.mat[0], p.tot.win, p.wp.ceniza[0]], [{ q: 2, sd: 7 }, 2, 1, 0]);
  assert.deepEqual(
    cobro.logros.map((a) => a.id),
    ['w1'],
  );
  assert.equal(p.gold, 101 + cobro.logros[0].g);
  const v = vistaResumen({ g: G, yo: 0, resultado: 'Victoria', cobro, pvp: false, zonas: 3 });
  assert.deepEqual([v.titulo, v.ganada, v.equipo, v.objetos.length], ['¡Victoria!', true, [], 1]);
  assert.match(v.texto, /Se abrió: .*Primera victoria/);
});

test('recompensas: al perder 70 % del oro, los objetos completos y ningún mapa', () => {
  const p = normProf({ gold: 0, items: { filo: 1 } }),
    G = mision((P) => Object.assign(P, { gold: 101, found: [icode(indice('filo'), 0, 0)] })),
    cobro = cobrar(p, G, 'Derrota');
  assert.equal(p.gold, 70 + oroPorRepetido(ITEMS[indice('filo')]));
  assert.deepEqual([cobro.abierto, p.wp.ceniza[0], p.hist[0].g], ['', -1, 70]);
  const v = vistaResumen({ g: G, yo: 0, resultado: 'Derrota', cobro, pvp: false, zonas: 3 });
  assert.match(v.texto, /70 % del oro \(70 de 101; 31 perdidos\)/);
  assert.deepEqual([v.tarjetas[0].v, v.tarjetas[0].de], ['70', '101']);
});

test('resumen: con más jugadores aparece el equipo', () => {
  const G = mision(undefined, jugador('mago'), jugador('tanque')),
    v = vistaResumen({ g: G, yo: 1, resultado: 'Derrota', cobro: null, pvp: true, zonas: 3 });
  assert.equal(v.equipo.length, 2);
  assert.match(v.texto, /^Te eliminaron\. Eliminaste a 0 héroes\.$/);
  assert.equal(leerJugador(G.pl[1]).nivel, 1);
});
