import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ASTUCIA,
  HAMBRE,
  HUEVO_REPETIDO,
  MASCOTAS,
  NIVEL_MASCOTA,
  PROB_HUEVO,
  costoDeNivel,
  mapaDelHuevo,
  mundoDe,
  probAstucia,
  tablaAstucia,
} from '../client/js/dominio/mascotas/catalogo.js';
import { ALIMENTO } from '../client/js/dominio/mundos/alimento.js';
import { sueloLibre } from '../client/js/dominio/mundos/escondites.js';
import { DIF } from '../client/js/dominio/mundos/dificultad.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { H } from '../client/js/dominio/partida/estado.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { pasoJugador } from '../client/js/dominio/partida/jugadores.js';
import { ATAQUE, pasoMascota } from '../client/js/dominio/partida/mascotas/ataque.js';
import { leerParaMascotas, pasoAlimento } from '../client/js/dominio/partida/mascotas/botin.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { mascotaDeMision, normMascotas } from '../client/js/dominio/perfil/mascotas.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { deHuevo } from '../client/js/presentacion/hud/registro/textos.js';
import { crearRegistroVM } from '../client/js/presentacion/hud/registro/viewmodel.js';
import { crearBolsaVM } from '../client/js/presentacion/hud/inventario/viewmodel.js';
import { mascotaHtml } from '../client/js/presentacion/menu/equipo/mascota.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';
import { crearMascotasVM } from '../client/js/presentacion/menu/mascotas/viewmodel.js';
import { vistaResumen } from '../client/js/presentacion/resumen/viewmodel.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

const mundo = (id) => WORLDS.findIndex((w) => w.id === id),
  lugar = (id) => MASCOTAS.findIndex((M) => M.mundo === id);
const cobrar = (p, g, yo = 0) =>
  cobrarMision(p, { g, st: g.pl[yo], resultado: 'Victoria', heroe: 'mago', gastados: [0, 0, 0, 0], ahora: 1, fecha: '' });
const recibido = () => JSON.parse(JSON.stringify(snap()));
const con = (id, mas = {}, resto = {}) =>
  normProf({ gold: 0, masc: { tiene: { [id]: { nv: 1, com: 100, ...mas } }, lleva: id }, ...resto });
// Vence al jefe final del mapa y dice lo que le tocó a cada quien.
function vencer(id, m, df, azar, lo = []) {
  semilla(2);
  const r = partida(jugador('mago', { df, wm: [mundo(id), m], lo }), jugador('tanque', { df, lo }));
  spawnMon('J', 500, 500);
  const jefe = Object.assign(H.mons.at(-1), { hp: 0, fin: 1 });
  siempre(azar);
  killMon(jefe, r.P);
  const g = recibido();
  return g.pl.map(leerParaMascotas);
}

test('hay una mascota distinta por cada mundo con jefe y su huevo sale en el mapa del jefe', () => {
  const conJefe = WORLDS.filter((W) => W.maps && !W.maps[0].pvp).map((W) => W.id);
  assert.deepEqual(MASCOTAS.map((M) => M.mundo).sort(), conJefe.sort());
  for (const campo of ['n', 'd', 'golpe']) assert.equal(new Set(MASCOTAS.map((M) => M[campo])).size, MASCOTAS.length);
  for (const M of MASCOTAS) if (mundoDe(M).maps.some((x) => x.boss)) assert.ok(mapaDelHuevo(M).boss, M.n);
});

test('huevos: solo del jefe final del mundo y desde Difícil', () => {
  for (const df of [1, 2, 3]) {
    assert.deepEqual(
      vencer('ceniza', 4, df, PROB_HUEVO[df] - 0.001).map((x) => x.huevo?.mundo),
      ['ceniza', 'ceniza'],
    );
    assert.deepEqual(
      vencer('ceniza', 4, df, PROB_HUEVO[df]).map((x) => x.huevo),
      [null, null],
    );
    assert.deepEqual(
      vencer('ceniza', 0, df, 0).map((x) => x.huevo),
      [null, null],
    );
  }
  assert.deepEqual(vencer('ceniza', 4, 0, 0), Array(2).fill({ huevo: null, gemas: 0, alimento: 0 }));
});

test('gemas de astucia: 20 % en Difícil, más en dificultades altas y con menos objetos; nunca en Normal', () => {
  assert.equal(probAstucia(1, 8), 0.2);
  assert.equal(probAstucia(0, 0), 0);
  assert.ok(probAstucia(2, 10) > probAstucia(1, 8) && probAstucia(3, 10) > probAstucia(2, 10));
  for (const df of [1, 2, 3]) for (let n = 1; n <= 8; n++) assert.ok(probAstucia(df, n - 1) > probAstucia(df, n));
  const dos = ['filo', 'coraza'],
    p = probAstucia(1, 2);
  assert.ok(Math.abs(p - (ASTUCIA.prob[1] + 6 * ASTUCIA.porObjetoMenos)) < 1e-9);
  assert.deepEqual(
    vencer('ceniza', 0, 1, p - 0.001, dos).map((x) => x.gemas),
    [1, 1],
  );
  assert.deepEqual(
    vencer('ceniza', 0, 1, p + 0.001, dos).map((x) => x.gemas),
    [0, 0],
  );
});

test('quitarse los objetos antes del jefe no da más suerte', () => {
  semilla(2);
  const { h, P, presencia } = partida(jugador('mago', { df: 1, lo: ['filo', 'coraza'] }));
  pasoJugador(h, P, 0.05);
  presencia[0].lo = [];
  pasoJugador(h, P, 0.05);
  assert.deepEqual([P.lo.length, P.masObjetos], [0, 2]);
});

test('el alimento se recoge al tocarlo y le toca uno a cada jugador', () => {
  for (const [w, W] of WORLDS.entries())
    for (const [m, mapa] of (W.maps || []).entries()) {
      semilla(w * 10 + m);
      const { h } = partida(jugador('mago', { wm: [w, m] }));
      if (mapa.pvp) assert.equal(h.alimento.length, 0);
      else assert.equal(h.alimento.length, mapa.arena || mapa.vigilia ? 1 : Math.min(ALIMENTO.porMapa, mapa.z), mapa.n);
      for (const l of h.alimento) assert.ok(sueloLibre(l, 20, h.mid), mapa.n);
    }
  semilla(1);
  const { h, P } = partida(jugador('mago'), jugador('tanque')),
    [l] = h.alimento;
  assert.deepEqual(recibido().al[0], [l.x, l.y]);
  pasoAlimento(h, h.pl);
  assert.equal(h.alimento.length, 2);
  Object.assign(P, { x: l.x, y: l.y });
  pasoAlimento(h, h.pl);
  pasoAlimento(h, h.pl);
  assert.equal(h.alimento.length, 1);
  assert.deepEqual(
    recibido().pl.map((st) => leerParaMascotas(st).alimento),
    [1, 1],
  );
});

test('su bono crece con el nivel; en Enfrentamiento no va y los datos raros se ignoran', () => {
  semilla(1);
  const vida = (msc, wm = [0, 0]) => pstats(partida(jugador('mago', { msc, wm })).P).maxhp,
    sin = vida(0),
    sapo = lugar('peste');
  assert.equal(vida([sapo, 1]) - sin, 60);
  assert.equal(vida([sapo, 10]) - sin, 240);
  assert.equal(vida([sapo, 999]) - sin, 240);
  assert.ok(vida([lugar('ceniza'), 1]) > sin, 'todas dan algo de estadísticas base');
  assert.equal(vida([sapo, 5], [mundo('arena'), 0]), vida(0, [mundo('arena'), 0]));
  for (const raro of [null, 'x', [99, 1], [sapo], [sapo, -1], {}]) assert.equal(vida(raro), sin);
});

for (const M of MASCOTAS)
  test(`${M.n}: ataca sola a quien está cerca, a su ritmo, y hace lo suyo`, () => {
    semilla(4);
    const { h, P } = partida(jugador('mago', { msc: [lugar(M.mundo), 3] }));
    h.mons = [];
    P.hp = 100;
    const poner = (t, d) => {
      spawnMon(t, P.x, P.y);
      return Object.assign(h.mons.at(-1), { x: P.x + d, y: P.y, hp: 1e5, mh: 1e5 });
    };
    const lejano = poner('m', ATAQUE.alcance + 100);
    pasoMascota(h, P, 5);
    assert.equal(lejano.hp, 1e5);
    const L = [60, 90, 120, 150].map((d) => poner('m', d));
    pasoMascota(h, P, 0.01);
    pasoMascota(h, P, ATAQUE.cada / 2); // todavía descansa
    const heridos = L.filter((m) => m.hp < 1e5);
    assert.equal(heridos.length, M.golpe === 'rayo' ? 3 : 1);
    assert.equal(heridos[0], L[0]);
    const efecto = {
      quema: () => L[0].burn > 0,
      envenena: () => L[0].vn > 0,
      frena: () => L[0].slow > 0,
      aturde: () => L[0].stun > 0,
      sangra: () => P.hp > 100,
      protege: () => P.tsh > 0,
      rayo: () => true,
      acecha: () => true,
    };
    assert.ok(efecto[M.golpe]());
    h.mons = [];
    const jefe = poner('J', 60);
    pasoMascota(h, P, 5);
    assert.ok(jefe.hp < 1e5);
    assert.ok(!(jefe.stun > 0), 'no aturde a los jefes');
    P.dead = 1;
    const queda = jefe.hp;
    pasoMascota(h, P, 5);
    assert.equal(jefe.hp, queda, 'caído el héroe, no pelea');
  });

test('perfil: los de antes y los dañados quedan bien', () => {
  const vacio = { tiene: {}, huevos: [], lleva: '', alimento: 0, gemas: 0 };
  assert.deepEqual(normProf({ gold: 5 }).masc, vacio);
  for (const raro of [null, 3, 'x', [], { tiene: 4, huevos: 'a', lleva: {}, alimento: -3, gemas: 'z' }])
    assert.deepEqual(normMascotas(raro), vacio);
  const m = normMascotas({
    tiene: { ceniza: { nv: 99, com: 500 }, otro: { nv: 1 } },
    huevos: ['ceniza', 'peste', 'peste', 'x'],
    lleva: 'peste',
    alimento: 2.7,
  });
  assert.deepEqual(m, { ...vacio, tiene: { ceniza: { nv: NIVEL_MASCOTA, com: 100 } }, huevos: ['peste'], alimento: 2 });
  assert.deepEqual(normMascotas(JSON.parse(JSON.stringify(m))), m);
});

test('al terminar: guarda lo ganado y la que fue pierde comida; un huevo repetido da alimento', () => {
  semilla(1);
  const { P } = partida(jugador('mago', { df: 1 }));
  P.paraMascotas = { huevo: lugar('peste') + 1, gemas: 1, alimento: 2 };
  const g = recibido(),
    p = con('ceniza', { com: HAMBRE.gasta }),
    cobro = cobrar(p, g);
  assert.deepEqual([p.masc.huevos, p.masc.gemas, p.masc.alimento, p.masc.tiene.ceniza.com], [['peste'], 1, 2, 0]);
  assert.equal(mascotaDeMision(p), 0, 'con hambre se queda en casa');
  const s = vistaResumen({ g, yo: 0, resultado: 'Victoria', cobro, pvp: false, zonas: 3 });
  assert.match(s.texto, /huevo de Sapo de Ciénaga.*Zorro de Ceniza tiene hambre/);
  assert.equal(s.materiales.filter((x) => /Huevo|gema|alimento/.test(x.texto)).length, 3);
  assert.equal(cobrar(p, g).mascotas.repetido, true);
  assert.deepEqual([p.masc.huevos, p.masc.alimento], [['peste'], 4 + HUEVO_REPETIDO]);
  const arena = con('ceniza');
  cobrar(arena, { ...g, wd: mundo('arena'), mp: 0 });
  assert.equal(arena.masc.tiene.ceniza.com, 100);
});

test('menú: abrir, llevar, comprar, alimentar y subir de nivel', () => {
  const p = normProf({ gold: 1000, masc: { huevos: ['ceniza', 'vacio'], gemas: 1 } });
  let guardados = 0;
  const vm = crearMascotasVM({ leer: () => p, guardar: () => guardados++ }),
    ver = (id) => vm.estado().fichas.find((f) => f.mundo === id);
  assert.deepEqual([ver('ceniza').estado, ver('peste').estado], ['huevo', 'falta']);
  assert.match(ver('peste').donde, /desde Difícil/);
  assert.match(vm.abrir('ceniza'), /Nació tu Zorro.*Ya va contigo/);
  assert.doesNotMatch(vm.abrir('vacio'), /contigo/);
  assert.equal(vm.abrir('peste'), '');
  assert.deepEqual(mascotaDeMision(p), [0, 1]);
  assert.equal(vm.alimentar('ceniza'), '', 'está llena');
  p.masc.tiene.ceniza.com = 0;
  assert.equal(mascotaDeMision(p), 0);
  assert.equal(vm.alimentar('ceniza'), '', 'no hay alimento');
  assert.match(vm.comprar(), /tienes 1/);
  assert.match(vm.alimentar('ceniza'), /25 %/);
  assert.equal(p.gold, 1000 - HAMBRE.precio);
  const costo = costoDeNivel(1);
  assert.match(vm.subir('ceniza'), /nivel 2/);
  assert.deepEqual([p.gold, p.masc.gemas], [1000 - HAMBRE.precio - costo.oro, 1 - costo.gemas]);
  assert.equal(vm.subir('ceniza'), '');
  assert.match(ver('ceniza').falta, /1 gema y \d+ de oro/);
  p.masc.gemas = 9;
  p.gold = 0;
  assert.equal(vm.subir('ceniza'), '', 'sin oro no sube');
  vm.alternar('vacio');
  assert.deepEqual(mascotaDeMision(p), [lugar('vacio'), 1]);
  vm.alternar('vacio');
  assert.equal(p.masc.lleva, '');
  assert.equal(guardados, 7);
  assert.equal(costoDeNivel(NIVEL_MASCOTA), null);
});

test('la tabla de la suerte dice que con menos objetos salen más gemas, y solo desde Difícil', () => {
  const filas = tablaAstucia(4);
  assert.deepEqual(
    filas.map((f) => f.n),
    DIF.slice(1).map((D) => D.n),
  );
  assert.equal(filas[0].llena, 0.2);
  for (const f of filas) assert.ok(f.vacia > f.tuya && f.tuya > f.llena, f.n);
});

test('el registro guarda el aviso de cada huevo, el tuyo y el de los demás', () => {
  const vm = crearRegistroVM(),
    [zorro] = MASCOTAS;
  vm.agregar(deHuevo({ mascota: zorro, jugador: '' }), 0);
  vm.agregar(deHuevo({ mascota: zorro, jugador: 'Ana' }), 0);
  for (let k = 0; k < 6; k++) vm.agregar({ titulo: 'Robo', texto: String(k) }, 1);
  const textos = vm.estado(2).map((a) => a.texto);
  assert.match(textos[0], /^¡Te salió un huevo de Zorro de Ceniza!/);
  assert.equal(textos[1], 'A Ana le salió un huevo de Zorro de Ceniza.');
});
test('el aviso grande del huevo cabe en un renglón del celular', () => {
  for (const mascota of MASCOTAS)
    for (const jugador of ['', 'W'.repeat(16)]) {
      const { corto } = deHuevo({ mascota, jugador });
      assert.ok(corto.length <= 32, corto);
    }
});

test('Equipo e inventario de la partida muestran la mascota que llevas', () => {
  const equipo = (p) => crearEquipoVM({ leer: () => p, guardar() {} }).estado().mascota;
  assert.equal(equipo(normProf({})), null);
  assert.equal(equipo(con('ceniza', {}, { masc: { tiene: { ceniza: { nv: 2, com: 50 } }, lleva: '' } })), null);
  const suya = equipo(con('peste', { nv: 3 }));
  assert.deepEqual([suya.mundo, suya.nivel, suya.conHambre], ['peste', 3, false]);
  assert.equal(equipo(con('peste', { com: 0 })).conHambre, true);
  assert.match(mascotaHtml(null), /^$/);
  const bolsa = (mascota) =>
    crearBolsaVM({ leer: () => con('peste'), leerMision: () => ({ botin: [], heroe: 'mago', mascota }) }).estado().mascota;
  assert.equal(bolsa(null), null); // en Enfrentamiento, o si se quedó en casa
  assert.equal(bolsa({ M: MASCOTAS[lugar('glaciar')], nivel: 4 }).mundo, 'glaciar');
});
