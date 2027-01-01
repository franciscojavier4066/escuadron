import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearEntrenamiento } from '../client/js/dominio/partida/entrenamiento.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { svDrop, svLibres, svPick, svTick } from '../client/js/dominio/partida/pasivas.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { COSTO_PASIVA, normPas, pasivasDeMision } from '../client/js/dominio/perfil/pasivas.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearPasivasVM } from '../client/js/presentacion/menu/pasivas/viewmodel.js';
import { SVI } from '../client/js/presentacion/graficos/iconos.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

const N = (id) => SVP.findIndex((s) => s.id === id);
const TOTAL = COSTO_PASIVA.reduce((a, b) => a + b);
function menu(datos) {
  const p = normProf(datos),
    puerto = { leer: () => p, guardar: () => puerto.guardados++, guardados: 0 };
  return { p, puerto, vm: crearPasivasVM(puerto) };
}
// Misión con esas pasivas compradas y `n` enemigos quietos pegados al héroe.
function pelea(pas, n = 0) {
  semilla(5);
  const j = partida(jugador('mago', { pas }));
  j.h.mons = [];
  for (let k = 0; k < n; k++) {
    spawnMon('m');
    Object.assign(j.h.mons.at(-1), { x: j.P.x + 40 + k * 8, y: j.P.y, hp: 1e6, mh: 1e6, stun: 0 });
  }
  return j;
}
const pasar = ({ h, P }, seg) => {
  for (let t = 0; t < seg; t += 0.05) svTick(P, 0.05, h);
};

test('hay 26 pasivas, cada una con id propio e icono', () => {
  assert.equal(SVP.length, 26);
  assert.equal(new Set(SVP.map((s) => s.id)).size, 26);
  assert.equal(SVI.length, 26);
  assert.equal(new Set(SVI).size, 26);
  for (const s of SVP) assert.ok(s.n && s.d.length > 20 && s.d.length <= 120 && /^#[0-9a-f]{6}$/.test(s.c), s.id);
  // Lo guardado y lo que viaja por la red dependen de estos ids y de su orden.
  assert.deepEqual(
    SVP.slice(0, 12).map((s) => s.id),
    'rastro bola hielo chispa cuchillas espinas iman corazon onda estrella drenaje luz'.split(' '),
  );
});

test('cada nivel cuesta más oro que el anterior y el máximo es V', () => {
  COSTO_PASIVA.reduce((a, b) => (assert.ok(b > a), b));
  const { p, puerto, vm } = menu({ gold: TOTAL + 50 });
  assert.match(vm.mejorar('bola'), /Compraste Bola de fuego.*Ya la llevas/);
  for (let k = 1; k < 5; k++) vm.mejorar('bola');
  assert.deepEqual([p.gold, p.pas.bola, puerto.guardados], [50, 5, 5]);
  p.gold = 1e6;
  assert.equal(vm.mejorar('bola'), '');
  assert.deepEqual([p.gold, p.pas.bola], [1e6, 5]);
  const f = vm.estado().fichas[N('bola')];
  assert.deepEqual([f.boton, f.sePuede, f.romano], ['Nivel máximo', false, 'V']);
});

test('el texto dice lo que gana cada nivel', () => {
  const { fichas } = menu({ pas: { bola: 2, iman: 2, hielo: 5 } }).vm.estado(),
    poder = (id) => fichas[N(id)].poder;
  assert.deepEqual(['bola', 'iman', 'hielo', 'luz'].map(poder), [
    'Fuerza 114 % → 128 %',
    'Oro +20 % → 30 %',
    'Fuerza 155 %',
    'Fuerza 100 % en nivel I',
  ]);
});

test('sin oro no compra ni guarda', () => {
  const { p, puerto, vm } = menu({ gold: COSTO_PASIVA[0] - 1 });
  assert.equal(vm.mejorar('onda'), '');
  assert.deepEqual([p.pas, puerto.guardados], [{}, 0]);
  assert.equal(vm.estado().fichas[N('onda')].falta, 'Te faltan 1 de oro');
});

test('se llevan 2 como máximo y solo las compradas', () => {
  const { p, vm } = menu({ pas: { bola: 1, hielo: 2, luz: 3 }, pasl: ['bola', 'hielo'] });
  assert.match(vm.alternar('luz'), /Solo puedes llevar 2/);
  assert.equal(vm.alternar('onda'), '');
  vm.alternar('bola');
  vm.alternar('luz');
  assert.deepEqual(p.pasl, ['hielo', 'luz']);
  assert.deepEqual(pasivasDeMision(p), [
    [N('hielo'), 2],
    [N('luz'), 3],
  ]);
});

test('los espacios 3, 4 y 5 cuestan 1500, 3000 y 6000 y ahí se acaban', () => {
  const { p, puerto, vm } = menu({ gold: 10499, pas: { bola: 1, hielo: 1, luz: 1 }, pasl: ['bola', 'hielo'] }),
    siguiente = () => vm.estado().siguiente;
  assert.deepEqual(siguiente(), { numero: 3, costo: 1500, falta: 0 });
  assert.match(vm.alternar('luz'), /compra otro espacio/);
  vm.comprarEspacio();
  vm.alternar('luz');
  assert.deepEqual([p.gold, p.pasl.length], [8999, 3]);
  assert.equal(siguiente().costo, 3000);
  vm.comprarEspacio();
  assert.deepEqual(siguiente(), { numero: 5, costo: 6000, falta: 1 });
  const guardados = puerto.guardados;
  assert.equal(vm.comprarEspacio(), '');
  assert.deepEqual([p.gold, p.pase, puerto.guardados], [5999, 4, guardados]);
  p.gold = 6000;
  assert.match(vm.comprarEspacio(), /5 pasivas/);
  assert.deepEqual([p.gold, p.pase, siguiente()], [0, 5, null]);
  p.gold = 1e6;
  assert.equal(vm.comprarEspacio(), '');
  assert.equal(p.gold, 1e6);
});

test('los espacios comprados se guardan y los datos raros no regalan ninguno', () => {
  const pas = Object.fromEntries(SVP.map((s) => [s.id, 1])),
    pasl = SVP.map((s) => s.id),
    con = (pase) => normProf({ pas, pasl, pase });
  assert.deepEqual(
    [undefined, 'x', -3, 4, 99].map((v) => [con(v).pase, con(v).pasl.length]),
    [
      [2, 2],
      [2, 2],
      [2, 2],
      [4, 4],
      [5, 5],
    ],
  );
});

test('con más compradas siempre quedan 2 espacios para el «?»', () => {
  for (const [traidas, espacios] of [
    [1, 4],
    [2, 4],
    [3, 5],
    [5, 7],
  ]) {
    const { P } = pelea(SVP.slice(0, traidas).map((_, i) => [i, 1]));
    for (let k = 0; k < 40; k++) {
      const [i] = svLibres(P).filter((x) => !P.sv[x]);
      if (i == null) break;
      P.sv[i] = 1;
    }
    assert.equal(Object.keys(P.sv).length, espacios);
    assert.equal(snap().pl[0][38][5], espacios);
  }
});

test('el perfil viejo sigue sirviendo y los datos raros se descartan', () => {
  const viejo = normProf({ gold: 10 });
  assert.deepEqual([viejo.pas, viejo.pasl], [{}, []]);
  // Un perfil de antes de las 25 no cambia, y las nuevas se guardan igual.
  const antes = { gold: 5, pas: { bola: 5, luz: 2 }, pasl: ['luz', 'bola'], pase: 3 },
    p = normProf(JSON.parse(JSON.stringify(antes)));
  assert.deepEqual({ gold: p.gold, pas: p.pas, pasl: p.pasl, pase: p.pase }, antes);
  const nuevo = normProf(JSON.parse(JSON.stringify(normProf({ pas: { pacto: 9, eco: 1, bola: 3 }, pasl: ['pacto', 'eco'] }))));
  assert.deepEqual([nuevo.pas, nuevo.pasl], [{ bola: 3, eco: 1, pacto: 5 }, ['pacto', 'eco']]);
  assert.deepEqual(normPas({ bola: 99, hielo: -1, nada: 3, luz: 'x', onda: 2.7 }), { bola: 5, onda: 2 });
  assert.deepEqual(normProf({ pas: { bola: 1 }, pasl: ['bola', 'bola', 'hielo', 7] }).pasl, ['bola']);
});

test('la misión empieza con lo comprado y adentro se siguen encontrando hasta 4', () => {
  const { P } = pelea([
    [N('bola'), 5],
    [N('luz'), 1],
  ]);
  assert.deepEqual(P.sv, { [N('bola')]: 5, [N('luz')]: 1 });
  const libres = svLibres(P);
  assert.ok(!libres.includes(N('bola')) && libres.includes(N('luz')) && libres.includes(N('onda')));
  P.so = [N('luz')];
  svPick(P, 0);
  assert.equal(P.sv[N('luz')], 2);
  assert.equal(P.sv[N('bola')], 5);
});

test('el anfitrión no acepta más pasivas ni niveles de los permitidos', () => {
  const { P } = pelea([[1, 99], null, [50, 3], ['x', 2], [2, 0], [3, 2], [4, 5]]);
  assert.deepEqual(P.sv, { 1: 5, 3: 2, 4: 5 });
  assert.equal(Object.keys(pelea(SVP.map((_, i) => [i, 1])).P.sv).length, 5);
  assert.equal(pelea('hola').P.sv, undefined);
  assert.equal(pelea(undefined).P.sv, undefined);
});

test('dos compradas que hacen pareja en III empiezan combinadas y con nivel V pegan más', () => {
  const dano = (l) => {
    const j = pelea(
      [
        [N('hielo'), l],
        [N('chispa'), l],
      ],
      1,
    );
    assert.deepEqual(j.P.se, [1]);
    assert.deepEqual(snap().pl[0][38][1], [1]);
    pasar(j, 10);
    return 1e6 - j.h.mons[0].hp;
  };
  assert.ok(dano(5) > dano(3));
});

test('comprar no quita «?»: se reparten por lo recogido en la misión', () => {
  semilla(2);
  const { h } = partida(jugador('mago', { pas: [[1, 5]] }), jugador('tanque'));
  for (let k = 0; k < 10; k++) svDrop({ x: 500, y: 500 });
  assert.deepEqual(
    h.pl.map((P) => P.svd),
    [5, 5],
  );
});

test('un monstruo normal suelta «?» el 2 % de las veces y un subjefe el 80 %', () => {
  for (const [azar, hay, zb] of [
    [0.019, 1],
    [0.021, 0],
    [0.79, 1, 0],
    [0.81, 0, 0],
  ]) {
    const { h, P } = pelea([], 1);
    h.mons[0].zb = zb;
    siempre(azar);
    killMon(h.mons.pop(), P);
    assert.equal(h.dr.filter((d) => d.t === '?').length, hay);
  }
});

test('el entrenamiento no usa las compradas', () => {
  const h = crearEntrenamiento({ peer: 'p0', s: jugador('mago', { pas: [[1, 5]] }) });
  assert.deepEqual(h.pl[0].sv, {});
});

test('Onda y Estrella golpean a toda la horda; la Onda aturde salvo a los jefes', () => {
  for (const id of ['onda', 'estrella']) {
    const j = pelea([[N(id), 1]], 6);
    pasar(j, 3.5);
    assert.ok(
      j.h.mons.every((m) => m.hp < 1e6),
      id,
    );
  }
  const j = pelea([[N('onda'), 1]], 1);
  spawnMon('J');
  const jefe = Object.assign(j.h.mons.at(-1), { x: j.P.x + 60, y: j.P.y, hp: 1e6, stun: 0 });
  pasar(j, 3.5);
  assert.deepEqual([j.h.mons[0].stun > 0, jefe.stun, jefe.hp < 1e6], [true, 0, true]);
});

test('Drenaje daña a 3 y cura solo si hay enemigos; Escudo de luz protege', () => {
  const j = pelea([[N('drenaje'), 3]], 5);
  j.P.hp = 100;
  pasar(j, 1);
  assert.equal(j.h.mons.filter((m) => m.hp < 1e6).length, 3);
  assert.ok(j.P.hp > 100);
  const solo = pelea([[N('drenaje'), 3]]);
  solo.P.hp = 100;
  pasar(solo, 5);
  assert.equal(solo.P.hp, 100);
  const luz = pelea([[N('luz'), 5]]);
  pasar(luz, 5);
  assert.ok(luz.P.tsh > 0 && luz.P.bf.tsh > 0);
});

test('más nivel, más daño, pero el V nunca pasa de 55 % sobre el I', () => {
  for (const id of ['rastro', 'bola', 'hielo', 'chispa', 'cuchillas', 'espinas', 'onda', 'estrella', 'drenaje']) {
    const [bajo, alto] = [1, 5].map((l) => {
      const j = pelea([[N(id), l]], 4);
      siempre(0.99); // sin golpes críticos
      j.P.lvl = 20; // con golpes grandes el redondeo casi no cuenta
      if (id === 'cuchillas') j.h.mons.forEach((m) => (m.x = j.P.x + 95));
      let dano = 0;
      for (let t = 0; t < 12; t += 0.05) {
        j.h.t += 0.05;
        svTick(j.P, 0.05, j.h);
      }
      dano = j.h.mons.reduce((a, m) => a + 1e6 - m.hp, 0);
      for (const p of [...(j.h.pz || []), ...(j.h.svp || [])]) dano += p.d;
      return dano;
    });
    assert.ok(alto > bajo, `${id}: ${bajo} → ${alto}`);
    assert.ok(alto / bajo < 1.57, `${id}: ×${(alto / bajo).toFixed(2)}`);
  }
});
