import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURM, WH, ZN } from '../client/js/dominio/mundos/mapa.js';
import { METEORITOS, METEO } from '../client/js/dominio/mundos/meteoritos.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { subjefeDe } from '../client/js/dominio/mundos/poblacion.js';
import { mapOpen } from '../client/js/dominio/mundos/progreso.js';
import { ROBO, SELLO } from '../client/js/dominio/mundos/robo.js';
import { eclipseEn } from '../client/js/dominio/mundos/terreno/eclipse.js';
import { JAULAS, encerrar } from '../client/js/dominio/mundos/terreno/jaulas.js';
import { pozaEn, pozas } from '../client/js/dominio/mundos/terreno/pozas.js';
import { EFECTO } from '../client/js/dominio/objetos/mundos-objetos.js';
import { pasoAtaudes } from '../client/js/dominio/partida/carmesi/ataudes.js';
import { leerEspinas, leerRobo, pasoAvisosRobo } from '../client/js/dominio/partida/carmesi/avisos.js';
import { infoJaula, lanzarJaula, pasoJaulas } from '../client/js/dominio/partida/carmesi/jaulas.js';
import { pasoPozas } from '../client/js/dominio/partida/carmesi/pozas.js';
import { frenoDeRobo, marcar, parteRobada } from '../client/js/dominio/partida/carmesi/robo.js';
import { pasoVinculo } from '../client/js/dominio/partida/carmesi/vinculo.js';
import { dmgPlayer, killMon } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { pasoMeteorito } from '../client/js/dominio/partida/meteorito.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { REGISTRO, crearRegistroVM } from '../client/js/presentacion/hud/registro/viewmodel.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

const MUNDO = WORLDS.findIndex((w) => w.id === 'carmesi');
const [CRIPTA, CLAUSTRO, FOSO, CADENAS, CATEDRAL] = [0, 1, 2, 3, 4];
// Una partida en ese mapa, sin monstruos. Al terminar el azar vale siempre 0.5: sin críticos ni esquivas.
function enMapa(m, { lo = [], df = 1, rl = 'tirador' } = {}) {
  semilla(71 + m);
  const juego = partida(jugador(rl, { wm: [MUNDO, m], lo, df }));
  siempre(0.5);
  juego.h.mons = [];
  juego.h.meteo = null;
  juego.P.lvl = 20;
  hostTick(0.01);
  Object.assign(juego.h, { mons: [], sev: [], altares: [[]], ataudes: [[]], ep: [], aw: [] });
  juego.P.bf.inv = 0;
  juego.P.sh = juego.P.tsh = 0;
  juego.S = pstats(juego.P);
  juego.P.hp = juego.S.maxhp;
  return juego;
}
function poner(h, t, dx = 60, dy = 0, mas = {}) {
  spawnMon(t);
  return Object.assign(h.mons.at(-1), { mh: 1e5, hp: 5e4, x: h.pl[0].x + dx, y: h.pl[0].y + dy, ...mas });
}
// Daño verdadero: lo que se quita es exacto.
const morder = (P, m, dano = 100, mas = {}) => dmgPlayer(P, dano, 't', 0, 0, 0, { de: m, ...mas });
const eventos = (h, k) => (h.sev || []).filter((e) => e[1] === k);

test('Bastión Carmesí se abre al ganar la Grieta del Vacío y no toca los perfiles guardados', () => {
  assert.equal(WORLDS[WORLDS[MUNDO].req].id, 'vacio');
  assert.equal(MUNDO, 10); // su lugar no cambia: viaja por la red y se guarda la elección
  const todo = [0, 1, 2, 3, 0],
    viejo = normProf({ wp: { ceniza: todo, vacio: todo } });
  assert.deepEqual(viejo.wp.vacio, todo);
  assert.deepEqual(viejo.wp.ceniza.slice(0, 5), todo);
  assert.ok(mapOpen(viejo, MUNDO, 0));
  assert.ok(!mapOpen(viejo, MUNDO, 1));
  assert.ok(!mapOpen(normProf({ wp: { ceniza: todo, vacio: [0, 0, 0, 0, -1] } }), MUNDO, 0));
  assert.deepEqual(normProf({ wp: { carmesi: [2, 1] } }).wp.carmesi.slice(0, 2), [2, 1]);
});

test('cada mapa tiene sus zonas y su subjefe, y el último al Señor de la Sangre', () => {
  const { maps } = WORLDS[MUNDO];
  assert.deepEqual(
    maps.map((m) => m.z),
    [3, 3, 4, 4, 3],
  );
  assert.deepEqual(
    maps.map((m) => subjefeDe(m, 0)),
    ['Xb', 'Xq', 'Xh', 'Xi', 'Xb'],
  );
  assert.equal(maps[CATEDRAL].bt, 'XS');
  for (const k of ['Xb', 'Xq', 'Xh', 'Xi', 'XS']) assert.ok(MON[k].boss && MON[k].roba > 0, k);
});

test('un enemigo se cura con parte de la vida que quita, más en dificultades altas', () => {
  const cura = [0, 1, 2, 3].map((df) => {
    const { h, P } = enMapa(CADENAS, { df }),
      m = poner(h, 'Xv');
    morder(P, m);
    return m.hp - 5e4;
  });
  cura.forEach((c, df) => assert.ok(Math.abs(c - 100 * MON.Xv.roba * ROBO.dificultad[df]) < 0.01, `${df}: ${c}`));
  const { h, P } = enMapa(CADENAS),
    lleno = poner(h, 'Xv', 60, 0, { hp: 1e5 }),
    comun = poner(h, 'r');
  morder(P, lleno);
  morder(P, comun);
  assert.equal(lleno.hp, 1e5);
  assert.equal(comun.hp, 5e4);
});

test('lo que absorbe un escudo no se roba', () => {
  const { h, P } = enMapa(CADENAS),
    m = poner(h, 'Xv');
  P.sh = 500;
  morder(P, m);
  assert.equal(m.hp, 5e4);
});

test('altar, gólem, marca y eclipse aumentan el robo', () => {
  const { h, P } = enMapa(CATEDRAL),
    m = poner(h, 'Xv');
  h.t = 5;
  const base = parteRobada(h, m, P);
  const altar = poner(h, 'Xt', 100);
  assert.ok(Math.abs(parteRobada(h, m, P) - base - ROBO.altar.mas) < 1e-9);
  altar.hp = 0;
  const golem = poner(h, 'Xg', 100);
  assert.ok(Math.abs(parteRobada(h, m, P) - base - ROBO.vinculo.mas) < 1e-9);
  golem.hp = 0;
  marcar(P, 5);
  assert.ok(Math.abs(parteRobada(h, m, P) - base - ROBO.marca) < 1e-9);
  P.bf.marca = 0;
  h.t = 21;
  assert.ok(eclipseEn(h.t).activa);
  assert.ok(Math.abs(parteRobada(h, m, P) / base - CURM.eclipse.robo) < 1e-9);
  // Cerca de un altar también roban los que no saben.
  altar.hp = 1;
  assert.ok(parteRobada(h, poner(h, 'r'), P) > 0);
});

test('el Gólem de Sangre reparte la curación y avisa al unir y al romperse', () => {
  const { h, P } = enMapa(CRIPTA),
    m = poner(h, 'Xv'),
    otro = poner(h, 'Xa', 90, 0, { hp: 100 }),
    golem = poner(h, 'Xg', 120, 0, { hp: 1e5 });
  pasoVinculo(h, h.pl);
  assert.equal(eventos(h, 'cg').length, 1);
  morder(P, m);
  assert.ok(m.hp > 5e4 && otro.hp > 100);
  golem.hp = 0;
  pasoVinculo(h, h.pl);
  assert.equal(eventos(h, 'cx').length, 1);
});

test('el murciélago cura al más herido y no a sí mismo', () => {
  const { h, P } = enMapa(CRIPTA),
    herido = poner(h, 'Xa', 90, 0, { hp: 100 }),
    m = poner(h, 'Xm');
  morder(P, m);
  assert.ok(herido.hp > 100);
  assert.equal(m.hp, 5e4);
});

test('la Cota refleja solo lo físico; con yelmo y rodela frenan más, con tope', () => {
  const solo = enMapa(CADENAS, { lo: ['cotaesp'] }),
    m = poner(solo.h, 'Xn');
  assert.ok(Math.abs(frenoDeRobo(solo.P) - EFECTO.cotaesp.freno) < 1e-9);
  morder(solo.P, m);
  assert.ok(m.hp > 5e4, 'el daño verdadero no se refleja');
  const antes = m.hp;
  dmgPlayer(solo.P, 200, 'f', 0, 0, 0, { de: m });
  assert.ok(m.hp < antes, 'el físico sí');
  const { P } = enMapa(CADENAS, { lo: ['cotaesp', 'yelmop', 'rodelao'], rl: 'tanque' });
  assert.ok(Math.abs(frenoDeRobo(P) - EFECTO.cotaesp.freno - EFECTO.yelmop.freno - EFECTO.rodelao.freno) < 1e-9);
  P.bf.sello = 5;
  assert.equal(frenoDeRobo(P), ROBO.tope);
});

test('los avisos dicen quién robó, cuánto, a quién, y lo que la Cota reflejó y bloqueó', () => {
  const { h, P } = enMapa(CADENAS, { lo: ['cotaesp'] }),
    m = poner(h, 'Xn');
  dmgPlayer(P, 300, 'f', 0, 0, 0, { de: m });
  pasoAvisosRobo(h, ROBO.aviso + 0.1);
  const [cr] = eventos(h, 'cr'),
    [cb] = eventos(h, 'cb');
  const R = leerRobo(cr[4], cr[5]),
    E = leerEspinas(cb[4], cb[5]);
  assert.equal(R.tipo, 'Xn');
  assert.equal(R.jugador, 0);
  assert.ok(R.vida > 0);
  assert.equal(E.bloqueo, Math.round(EFECTO.cotaesp.freno * 100));
  assert.ok(E.reflejo > 0);
  h.sev = [];
  pasoAvisosRobo(h, ROBO.aviso + 0.1);
  assert.equal(h.sev.length, 0, 'no se repiten');
});

test('un ataúd suelta vampiros al acercarse; roto de lejos, no', () => {
  const { h, P } = enMapa(CLAUSTRO),
    m = poner(h, 'Xc', 400);
  const paso = (t) => pasoAtaudes(h, h.pl, t),
    vampiros = () => h.mons.filter((q) => q.t === 'Xv').length;
  paso(0.1);
  assert.ok(m.hp > 0);
  killMon(m, P);
  paso(2);
  assert.equal(vampiros(), 0);
  poner(h, 'Xc', 100);
  paso(0.1);
  assert.equal(vampiros(), 0, 'primero avisa');
  paso(1);
  assert.equal(vampiros(), 3);
});

test('las pozas de sangre marcan y curan al enemigo; las de azufre queman', () => {
  const { h, P } = enMapa(FOSO),
    lista = pozas(h.mid),
    ir = (c, o) => Object.assign(o, { x: c.x, y: c.y });
  assert.ok(lista.length > ZN * 4 && lista.some((c) => c.sangre) && lista.some((c) => !c.sangre));
  assert.ok(!pozaEn(h.mid, 1200, WH - 260), 'la salida queda libre');
  const sangre = lista.find((c) => c.sangre),
    m = ir(sangre, poner(h, 'Xn'));
  ir(sangre, P);
  h.pozT = 0;
  pasoPozas(h, h.pl, 0.1);
  assert.ok(P.bf.marca > 0 && m.hp > 5e4);
  P.bf.marca = 0;
  ir(
    lista.find((c) => !c.sangre),
    P,
  );
  pasoPozas(h, h.pl, 0.1);
  assert.ok(!(P.bf.marca > 0) && P.ft > 0);
});

test('la jaula avisa, se cierra y golpea a quien sigue adentro', () => {
  const { h, P, S } = enMapa(CADENAS);
  assert.ok(lanzarJaula(h, P));
  assert.ok(!lanzarJaula(h, P), 'una a la vez');
  assert.equal(infoJaula(h)[3], 0);
  pasoJaulas(h, h.pl, JAULAS.aviso + 0.01);
  assert.equal(snap(h).ja[3], 1);
  assert.equal(P.hp, S.maxhp);
  pasoJaulas(h, h.pl, JAULAS.cierra + 0.01);
  assert.equal(infoJaula(h), null);
  assert.ok(P.hp < S.maxhp);
});

test('una jaula cerrada no se cruza caminando, ni hacia afuera ni hacia adentro', () => {
  const J = { x: 0, y: 0, r: 170 },
    sale = { x: 200, y: 0 },
    entra = { x: 100, y: 0 },
    dentro = { x: 40, y: 0 };
  assert.ok(encerrar(J, { x: 140, y: 0 }, sale) && sale.x < J.r);
  assert.ok(encerrar(J, { x: 250, y: 0 }, entra) && entra.x > J.r);
  assert.ok(!encerrar(J, { x: 0, y: 0 }, dentro) && dentro.x === 40);
});

test('el Meteorito de sangre cura desde su cráter y al romperlo el equipo recibe el Sello', () => {
  const { h, P } = enMapa(CRIPTA),
    tipo = METEORITOS.findIndex((T) => T.id === 'carmesi');
  h.t = 30;
  h.meteo = { tipo, fase: 'cae', t: 0, x: P.x + 150, y: P.y };
  P.bf.inv = 1;
  pasoMeteorito(h, h.pl, 0.1);
  P.bf.inv = 0;
  assert.equal(h.meteo.fase, 'roca');
  const m = poner(h, 'Xa', 200);
  pasoMeteorito(h, h.pl, 0.1);
  assert.ok(m.hp > 5e4);
  h.meteo.m.hp = 0;
  const robo = pstats(P).ls;
  pasoMeteorito(h, h.pl, 0.1);
  assert.equal(P.bf.sello, SELLO.dura);
  assert.equal(frenoDeRobo(P), SELLO.freno);
  assert.ok(Math.abs(pstats(P).ls - robo - SELLO.robo) < 1e-9);
  assert.equal(leerJugador(snap(h).pl[0]).efectos.sello, SELLO.dura);
  assert.ok(METEO.drena > 0);
});

test('el registro guarda los últimos avisos, junta los repetidos y los borra con el tiempo', () => {
  const vm = crearRegistroVM(),
    aviso = (n, clave) => ({ clase: 'robo', clave, titulo: 'Robo de vida', texto: String(n) });
  vm.agregar(aviso(1, 'a'), 0);
  vm.agregar(aviso(2, 'a'), 1);
  assert.deepEqual(
    vm.estado(1).map((a) => a.texto),
    ['2'],
  );
  for (let k = 0; k < 9; k++) vm.agregar(aviso(k, 'k' + k), 2);
  assert.equal(vm.estado(2).length, REGISTRO.lineas);
  assert.equal(vm.estado(2).at(-1).texto, '8');
  vm.agregar({ ...aviso('gólem'), importante: true }, 2);
  for (let k = 0; k < 9; k++) vm.agregar(aviso(k, 'k' + k), 2);
  assert.equal(vm.estado(2)[0].texto, 'gólem', 'los importantes no los saca un aviso común');
  assert.ok(vm.estado(2 + REGISTRO.dura - 0.5).every((a) => a.yendose));
  assert.equal(vm.estado(2 + REGISTRO.dura).length, 0);
});

test('los 5 mapas corren solos sin errores y mandan pocos datos', () => {
  for (const m of [0, 1, 2, 3, 4]) {
    semilla(5 + m);
    const { h, P } = partida(jugador('tanque', { wm: [MUNDO, m] }));
    for (let k = 0; k < 600; k++) {
      P.hp = 1e5;
      hostTick(1 / 15);
    }
    assert.equal(h.st, 'play');
    assert.equal(CURM.lay, WORLDS[MUNDO].maps[m].lay);
    assert.ok(JSON.stringify(snap(h)).length < 9000);
  }
});
