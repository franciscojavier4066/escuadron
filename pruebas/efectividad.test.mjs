import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { DESGASTE, codificarDesgaste, leerDesgaste } from '../client/js/dominio/objetos/desgaste.js';
import { estadoDe, multiplicador } from '../client/js/dominio/objetos/efectividad.js';
import { mkIt } from '../client/js/dominio/objetos/equipo.js';
import { segmentoDe } from '../client/js/dominio/objetos/segmentos.js';
import { dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { gastar } from '../client/js/dominio/partida/desgaste.js';
import { crearEntrenamiento } from '../client/js/dominio/partida/entrenamiento.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { setH } from '../client/js/dominio/partida/estado.js';
import { desgasteDe } from '../client/js/dominio/partida/leer-resumen.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { costoReparar, efectividadDe, reparar, repararPuesto } from '../client/js/dominio/perfil/efectividad.js';
import { defProf, normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { icode } from '../client/js/dominio/objetos/calidad.js';
import { vistaBarra } from '../client/js/presentacion/hud/barra/viewmodel.js';
import { crearDesgasteVM } from '../client/js/presentacion/hud/desgaste/viewmodel.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';
import { crearHerreroVM } from '../client/js/presentacion/menu/herrero/viewmodel.js';
import { crearInventarioVM } from '../client/js/presentacion/menu/inventario/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const indice = (id) => ITEMS.indexOf(ITEM[id]);
const puerto = (p) => ({ leer: () => p, guardar() {} });
// Un héroe nivel 20 con esas piezas: { id: [calidad, semilla, mejora, efectividad] }.
function heroe(piezas, rl = 'luchador', mas = {}) {
  semilla(3);
  const j = partida(jugador(rl, { lo: Object.keys(piezas), lq: Object.values(piezas), ...mas }));
  j.P.lvl = 20;
  return j;
}

test('perfil: uno guardado antes de la efectividad queda con todo al 100 % y sin perder nada', () => {
  const viejo = { v: 2, gold: 900, items: { filo: 1, corona: { q: 2, sd: 7 } }, lo: ['filo'], up: { filo: 3 } },
    p = normProf(JSON.parse(JSON.stringify(viejo)));
  assert.deepEqual([p.gold, p.items, p.lo, p.up, p.dur], [900, viejo.items, ['filo'], { filo: 3 }, {}]);
  assert.deepEqual([efectividadDe(p, 'filo'), efectividadDe(p, 'corona')], [100, 100]);
  assert.deepEqual(normProf(undefined).dur, defProf().dur);
});

test('perfil: la efectividad se limita a 0–100 y se ignora lo dañado', () => {
  const items = { filo: 1, corona: 1, botas: 1, capa: 1, coraza: 1 },
    p = normProf({ items, dur: { filo: -20, corona: 250, botas: 'x', capa: 0, coraza: 63.9, daga: 40, inventado: 5 } });
  assert.deepEqual(p.dur, { filo: 0, capa: 0, coraza: 63 });
  assert.deepEqual(normProf(JSON.parse(JSON.stringify(p))).dur, p.dur);
  for (const dur of [null, 7, 'x', []]) assert.deepEqual(normProf({ items, dur }).dur, {});
});

test('efectividad: da su misma parte de las estadísticas, y avisa bajo 25 % y en 0 %', () => {
  assert.deepEqual([100, 75, 50, 1, 0, -5, 300, undefined].map(multiplicador), [1, 0.75, 0.5, 0.01, 0, 0, 1, 1]);
  assert.deepEqual([100, 25, 24, 1, 0].map(estadoDe), ['bien', 'bien', 'baja', 'baja', 'nula']);
});

test('efectividad: de 100 a 0 % el ataque baja parejo hasta el del héroe sin el objeto', () => {
  const ataque = (e) => pstats(heroe({ filo: [2, 7, 3, e] }).P).atk,
    sin = pstats(heroe({}).P).atk,
    [lleno, medio, nulo] = [100, 50, 0].map(ataque);
  assert.ok(lleno > sin);
  assert.ok(Math.abs(nulo - sin) < 1e-9);
  for (let e = 100; e > 0; e -= 5) assert.ok(ataque(e) > ataque(e - 5));
  assert.ok(medio > sin && medio < lleno);
  const { P } = heroe({ botas: [0, 0, 0, 50] });
  assert.equal(P.it[0].s.ms, ITEM.botas.s.ms / 2);
});

test('efectividad: en 0 % tampoco cuentan la pasiva, el efecto, la piedra ni el set', () => {
  const con = (e) => {
    const { P } = heroe({ dcasco: [0, 0, 0, e], dbotas: [0, 0, 0, e], corazav: [3, 5, 0, e] }, 'luchador', {
      lg: ['', '', 'vi'],
    });
    P.lvl = 20;
    hostTick(0.05);
    return [P.dset, P.ef.size, P.gs.vi || 0, P.ips.size];
  };
  assert.deepEqual(con(1), [2, 1, 0.08, 1]);
  assert.deepEqual(con(0), [0, 0, 0, 0]);
});

test('quien juega con una versión anterior, sin efectividad, sigue al 100 %', () => {
  const { P } = heroe({ filo: [0, 0, 0] });
  assert.equal(P.it[0].s.atk, ITEM.filo.s.atk);
});

test('desgaste: todo objeto del juego se gasta con algún uso', () => {
  for (const it of ITEMS)
    assert.ok(
      Object.values(DESGASTE[segmentoDe(it.id)] ?? {}).some((n) => n > 0),
      it.id,
    );
});

test('desgaste: cada tipo se gasta con su uso y solo si ya está activo', () => {
  const { P } = heroe({ filo: [0, 0, 0, 100], coraza: [0, 0, 0, 100], botas: [0, 0, 0, 100], corona: [0, 0, 0, 100] });
  P.lvl = 10; // la corona pide nivel 18
  gastar(P, 'basico', 100);
  assert.deepEqual(Object.keys(P.dg), ['filo']);
  dmgPlayer(P, 50, 't');
  assert.deepEqual(Object.keys(P.dg), ['filo', 'coraza']);
  gastar(P, 'camino', 10);
  assert.deepEqual(Object.keys(P.dg), ['filo', 'coraza', 'botas']);
});

test('desgaste: al caminar en una misión se gastan las botas', () => {
  const { P, presencia } = heroe({ botas: [0, 0, 0, 100] });
  for (let i = 0; i < 100; i++) {
    presencia[0].y -= 10;
    hostTick(0.05);
  }
  assert.ok(P.dg.botas > 0.2 && P.dg.botas < 0.4, String(P.dg.botas));
});

test('desgaste: baja las estadísticas en plena misión y se detiene en 0 % sin perder la pieza', () => {
  const { P } = heroe({ filo: [0, 0, 0, 30] }),
    antes = pstats(P).atk;
  gastar(P, 'basico', 10 / DESGASTE.arma.basico);
  assert.ok(pstats(P).atk < antes);
  gastar(P, 'basico', 1e5);
  const tope = P.dg.filo;
  gastar(P, 'basico', 1e5);
  assert.deepEqual([P.dg.filo, P.it, P.lo], [tope, [], ['filo']]);
});

test('desgaste: no cuenta en Enfrentamiento ni en la práctica', () => {
  const w = WORLDS.findIndex((x) => x.maps?.some((m) => m.pvp) || x.pvp),
    m = Math.max(
      0,
      WORLDS[w].maps.findIndex((x) => x.pvp),
    );
  const { P } = heroe({ botas: [0, 0, 0, 100] }, 'luchador', { wm: [w, m] });
  gastar(P, 'camino', 50);
  assert.deepEqual(P.dg, {});
  const h = crearEntrenamiento({ peer: 'p0', s: jugador('mago', { lo: ['botas'], lq: [[0, 0, 0, 100]] }) });
  setH(h);
  gastar(h.pl[0], 'camino', 50);
  assert.deepEqual(h.pl[0].dg, {});
});

test('sala: el desgaste viaja como un número por pieza y nada si no hay', () => {
  assert.deepEqual(leerDesgaste(codificarDesgaste(86, 41.9)), { i: 86, puntos: 41 });
  const { P } = heroe({ filo: [0, 0, 0, 100], coraza: [0, 0, 0, 100] });
  assert.equal(snap().pl[0][40], 0);
  P.dg = { filo: 12.7, coraza: 0.4 };
  assert.deepEqual(snap().pl[0][40], [indice('filo') + 1200]);
  assert.deepEqual(desgasteDe(snap().pl[0]), { filo: 12 });
  assert.deepEqual([desgasteDe([]), desgasteDe()], [{}, {}]);
});

const terminar = (p, P) =>
  cobrarMision(p, {
    g: snap(),
    st: snap().pl[0],
    resultado: 'Derrota',
    heroe: P.rl,
    gastados: [0, 0, 0, 0],
    ahora: 1,
    fecha: '',
  });

test('al terminar la misión el desgaste pasa al perfil y dice qué hay que reparar', () => {
  const p = normProf({ items: { filo: 1, coraza: 1 }, lo: ['filo', 'coraza'], dur: { filo: 30 } }),
    { P } = heroe({ filo: [0, 0, 0, 30], coraza: [0, 0, 0, 100] });
  P.dg = { filo: 12.7, coraza: 5 };
  const { gastadas } = terminar(p, P);
  assert.deepEqual(p.dur, { filo: 18, coraza: 95 });
  assert.deepEqual(
    gastadas.map((x) => [x.id, x.efectividad]),
    [['filo', 18]],
  );
});

test('una pieza mejor que reemplaza a la tuya llega al 100 %; una repetida no la repara', () => {
  const p = normProf({ items: { filo: 1, coraza: 1 }, dur: { filo: 10, coraza: 10 } }),
    { P } = heroe({});
  P.found = [icode(indice('filo'), 2, 7), icode(indice('coraza'), 0, 0)];
  terminar(p, P);
  assert.deepEqual(p.dur, { coraza: 10 });
});

test('reparar: cobra según lo perdido y sin oro no cambia nada', () => {
  const p = normProf({ gold: 100, items: { filo: 1, corona: 1 }, dur: { filo: 50, corona: 0 } });
  assert.deepEqual([costoReparar(p, 'filo'), costoReparar(p, 'corona')], [60, 780]);
  assert.deepEqual(reparar(p, 'corona'), { ok: false, costo: 780, falta: 680 });
  assert.deepEqual([p.gold, p.dur.corona], [100, 0]);
  assert.equal(reparar(p, 'filo').ok, true);
  assert.deepEqual([p.gold, p.dur], [40, { corona: 0 }]);
  assert.equal(reparar(p, 'filo').ok, false); // ya está al 100 %
  assert.equal(p.gold, 40);
  assert.equal(reparar(p, 'daga').ok, false); // no la tiene
});

test('reparar todo: empieza por lo más gastado y dice cuánto oro falta', () => {
  const p = normProf({
    gold: 80,
    items: { filo: 1, coraza: 1, botas: 1 },
    lo: ['filo', 'coraza'],
    dur: { filo: 50, coraza: 90, botas: 0 },
  });
  assert.deepEqual(repararPuesto(p), { reparadas: 2, quedan: 0, falta: 0 });
  assert.deepEqual([p.gold, p.dur], [3, { botas: 0 }]);
  Object.assign(p, { gold: 10, dur: { filo: 0 } });
  assert.deepEqual(repararPuesto(p), { reparadas: 0, quedan: 1, falta: 110 });
});

test('herrero: reparar en plena misión deja la pieza al 100 % para el anfitrión y al terminar', () => {
  const p = normProf({ gold: 500, items: { filo: 1 }, lo: ['filo'], dur: { filo: 40 } }),
    { P } = heroe({ filo: [0, 0, 0, 40] });
  P.dg = { filo: 20.5 };
  const vm = crearHerreroVM({
      ...puerto(p),
      leerMision: () => ({ mid: 'm', materiales: [0, 0, 0, 0], desgaste: desgasteDe(snap().pl[0]) }),
    }),
    pieza = () => vm.estado().objetos[0];
  assert.deepEqual([pieza().efectividad, pieza().estado, pieza().reparar.falta], [20, 'baja', 0]);
  assert.equal(vm.reparar('filo'), true);
  assert.deepEqual([p.gold, pieza().efectividad, pieza().reparar], [500 - 96, 100, null]);
  assert.equal(vm.reparar('filo'), false);
  P.lq = [[0, 0, 0, p.dur.filo]]; // lo que manda la sala
  mkIt(P);
  assert.equal(P.it[0].s.atk, ITEM.filo.s.atk);
  P.dg.filo += 5;
  terminar(p, P);
  assert.deepEqual(p.dur, { filo: 95 });
  // Si se cierra el juego a media misión, el perfil vuelve a cargar sin pasarse de 100 %.
  assert.deepEqual(normProf({ ...p, dur: { filo: 120 } }).dur, {});
});

test('equipo: la silueta avisa, el total baja y el botón repara', () => {
  const p = normProf({ gold: 1000, items: { filo: 1, coraza: 1 }, lo: ['filo', 'coraza'], dur: { filo: 0, coraza: 24 } }),
    vm = crearEquipoVM(puerto(p)),
    casilla = (k) => vm.estado().casillas.find((c) => c.k === k);
  assert.deepEqual([casilla('arma').estado, casilla('armadura').estado], ['nula', 'baja']);
  assert.ok(!vm.estado().totales.some((t) => t.n === 'Ataque'));
  const { cuantas, urgentes, nulas, costo } = vm.estado().porReparar;
  assert.deepEqual([cuantas, urgentes, nulas], [2, 2, 1]);
  assert.match(vm.repararPuesto(), /vuelve al 100 %/);
  assert.deepEqual([p.gold, vm.estado().porReparar], [1000 - costo, null]);
  assert.ok(vm.estado().totales.some((t) => t.n === 'Ataque'));
});

test('inventario: reparar una pieza dice cuánto costó o cuánto falta', () => {
  const p = normProf({ gold: 30, items: { filo: 1 }, dur: { filo: 0 } }),
    vm = crearInventarioVM(puerto(p));
  assert.match(vm.reparar('filo'), /Te faltan 90 de oro/);
  p.gold = 120;
  assert.match(vm.reparar('filo'), /por 120 de oro/);
  assert.equal(vm.estado().detalle.efectividad, 100);
});

test('barra de la partida: descuenta lo guardado y lo perdido en la misión', () => {
  const { P } = heroe({ filo: [0, 0, 0, 40], coraza: [0, 0, 0, 100] });
  P.dg = { filo: 20 };
  const v = vistaBarra({
    G: snap(),
    idx: 0,
    heroe: { y: 6000, cds: { q: 0, w: 0, e: 0, r: 0 }, jcd: 0, hech: ['destello', ''], hcd: {} },
    yo: {
      rl: 'luchador',
      lo: ['filo', 'coraza'],
      lq: [
        [0, 0, 0, 40],
        [0, 0, 0, 100],
      ],
    },
    recarga: () => 10,
  });
  assert.deepEqual(
    v.objetos.map((o) => [o.efectividad, o.estado]),
    [
      [20, 'baja'],
      [100, 'bien'],
    ],
  );
});

test('avisos en partida: una vez al bajar de 25 %, otra al llegar a 0 %, y de nuevo tras reparar', () => {
  const vm = crearDesgasteVM(),
    con = (e, mid = 'm') => vm.revisar(mid, [{ it: ITEM.filo, efectividad: e }]).map((a) => a.titulo);
  assert.deepEqual([con(26), con(24), con(10), con(0), con(0)], [[], ['Equipo gastado'], [], ['Equipo en 0 %'], []]);
  assert.deepEqual([con(100), con(20)], [[], ['Equipo gastado']]);
  assert.deepEqual(con(20, 'otra'), ['Equipo gastado']);
});
