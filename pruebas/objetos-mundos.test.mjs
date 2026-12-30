import assert from 'node:assert/strict';
import { test } from 'node:test';
import { METEORITOS } from '../client/js/dominio/mundos/meteoritos.js';
import { icode, idec, rollAff } from '../client/js/dominio/objetos/calidad.js';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { kindLo } from '../client/js/dominio/objetos/equipo.js';
import { EFECTO, OBJETOS_DE_MUNDO, ORIGEN } from '../client/js/dominio/objetos/mundos-objetos.js';
import { SEGMENTOS, segmentoDe } from '../client/js/dominio/objetos/segmentos.js';
import { hostActions } from '../client/js/dominio/partida/acciones.js';
import { pickItem } from '../client/js/dominio/partida/botin.js';
import { dmgMon, dmgPlayer, usePot } from '../client/js/dominio/partida/dano.js';
import { alEsquivar } from '../client/js/dominio/partida/efectos-objetos.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { setDK } from '../client/js/dominio/partida/estado.js';
import { addPoison, descargar, dotTick, frenar, romperEscudos } from '../client/js/dominio/partida/estados-alterados.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { pasoLances, preparar } from '../client/js/dominio/partida/habilidades/lanzar.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearTiendaVM } from '../client/js/presentacion/menu/tienda/viewmodel.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

const IDS = OBJETOS_DE_MUNDO.map((it) => it.id);
// Un héroe de nivel 20 con esos objetos ya activos, lejos de los monstruos del mapa.
function heroe(rl, ...lo) {
  siempre(0.5);
  const p = partida(jugador(rl, { lo }));
  p.h.mons = [];
  p.h.meteo = null;
  p.P.lvl = 20;
  hostTick(0.01);
  p.h.mons = [];
  p.P.hp = pstats(p.P).maxhp;
  p.P.sh = p.P.tsh = 0;
  p.h.sev = [];
  return p;
}
function enemigo(h, dx, dy = 0, mas = {}) {
  spawnMon('r');
  const m = Object.assign(h.mons.at(-1), { hp: 1e6, mh: 1e6, x: h.pl[0].x + dx, y: h.pl[0].y + dy, ...mas });
  return m;
}
// Lanza la habilidad y le deja hacer efecto.
const cast = (P, k, x, y) => {
  preparar(P, k, x, y);
  pasoLances(P, 1);
};
const basico = (m, P) => {
    setDK('b');
    dmgMon(m, 100, P, { ...pstats(P), crit: 0, ls: 0 });
  },
  perdio = (m) => m.mh - m.hp,
  eventos = (h, k) => (h.sev || []).filter((e) => e[1] === k).length;

test('hay al menos uno nuevo por cada tipo de la tienda, con su mundo, y no se venden', () => {
  assert.deepEqual(new Set(IDS.map(segmentoDe)), new Set(SEGMENTOS.map((s) => s.id)));
  assert.equal(IDS.length, 14);
  for (const it of OBJETOS_DE_MUNDO) {
    assert.ok(ORIGEN[it.mundo] && METEORITOS.some((T) => T.id === it.mundo), it.id);
    assert.ok(EFECTO[it.id], it.id);
  }
  const vm = crearTiendaVM({ leer: () => normProf({}), guardar() {} });
  assert.ok(!vm.estado().objetos.some((o) => IDS.includes(o.it.id)));
});

test('un héroe lleva 10: escudo y orbe comparten la mano secundaria', () => {
  assert.equal(kindLo(IDS).length, 10);
});

test('los objetos caben en el código de red y los de antes conservan su lugar', () => {
  assert.deepEqual(
    ITEMS.slice(73, 87).map((it) => it.id),
    IDS,
  );
  const i = ITEMS.indexOf(ITEM.relicario);
  assert.deepEqual(idec(icode(i, 3, 9999)), { i, q: 3, sd: 9999 });
  assert.equal(rollAff(i, 3, 5).x.length, 4);
});

test('un perfil con los objetos nuevos se guarda y uno viejo sigue igual', () => {
  const p = normProf({ slots: 10, items: { filop: { q: 2, sd: 4 }, botas: 1 }, lo: ['filop', 'botas'], up: { filop: 3 } });
  assert.deepEqual(p.items, { filop: { q: 2, sd: 4 }, botas: 1 });
  assert.deepEqual(p.lo, ['filop', 'botas']);
  assert.equal(p.up.filop, 3);
});

test('solo caen en su mundo o de su meteorito', () => {
  semilla(8);
  partida(jugador('luchador'));
  for (let i = 0; i < 400; i++) assert.equal(ITEMS[pickItem(true)].mundo, undefined);
  const caen = Array.from({ length: 600 }, () => ITEMS[pickItem(true, 'peste')]).filter((it) => it.mundo);
  assert.ok(caen.length > 150 && caen.length < 270, String(caen.length));
  assert.deepEqual(new Set(caen.map((it) => it.id)), new Set(['botasesp', 'filop', 'fajal']));
});

test('no hacen nada hasta llegar a su nivel', () => {
  const { h, P } = heroe('luchador', 'filop');
  P.lvl = ITEM.filop.lv - 1;
  hostTick(0.01);
  h.mons = [];
  const m = enemigo(h, 50);
  basico(m, P);
  assert.ok(!(m.vn > 0));
});

test('Botas de Espora: menos veneno y menos lentitud solo en charcos', () => {
  const veneno = (P) => {
      addPoison(P);
      const antes = P.hp;
      dotTick(P, 0.5);
      return antes - P.hp;
    },
    con = heroe('luchador', 'botasesp').P,
    vidaCon = pstats(con).maxhp;
  assert.equal(veneno(con), Math.round(vidaCon * 0.012 * 0.65 * 0.5));
  frenar(con, 2, 'charco');
  assert.equal(con.bf.lag, 1);
  frenar(con, 2);
  assert.equal(con.bf.lag, 2);
});

test('Yelmo de Tormenta: media descarga y escudo ante un crítico, con espera', () => {
  const { P } = heroe('mago', 'yelmot');
  P.en = 300;
  descargar(P, 0.5);
  const quita = 300 - P.en;
  const sin = heroe('mago').P;
  sin.en = 300;
  descargar(sin, 0.5);
  assert.ok(Math.abs((300 - sin.en) / 2 - quita) < 1e-9);
  const otra = heroe('mago', 'yelmot');
  siempre(0.1); // crítico enemigo
  const golpe = { por: { t: 'S' } };
  dmgPlayer(otra.P, 10, 'f', 1, 0, 0, golpe);
  assert.ok(otra.P.tsh > 0);
  assert.equal(eventos(otra.h, 'oy'), 1);
  dmgPlayer(otra.P, 10, 'f', 1, 0, 0, golpe);
  assert.equal(eventos(otra.h, 'oy'), 1);
});

test('Coraza de Vacío: 20 % menos de daño verdadero y un pulso al romperse el escudo', () => {
  const { h, P } = heroe('luchador', 'corazav'),
    m = enemigo(h, 100),
    lejos = enemigo(h, 600),
    antes = P.hp;
  dmgPlayer(P, 100, 't', 0);
  assert.equal(antes - P.hp, 80);
  assert.equal(perdio(m), 0);
  P.tsh = 50;
  dmgPlayer(P, 100, 't', 0);
  assert.ok(perdio(m) > 0);
  assert.equal(perdio(lejos), 0);
  const tras = perdio(m);
  P.tsh = 50;
  romperEscudos(P); // todavía en espera
  assert.equal(P.tsh, 0);
  assert.equal(perdio(m), tras);
  h.t += 9;
  P.tsh = 50;
  romperEscudos(P);
  assert.ok(perdio(m) > tras);
});

test('Broquel Pararrayos: al quinto golpe parado suelta el arco a 3 enemigos', () => {
  const { h, P } = heroe('tanque', 'broquel'),
    ms = [60, 90, 120, 150].map((x) => enemigo(h, x));
  P.sh = 1e5;
  for (let i = 0; i < 4; i++) dmgPlayer(P, 20, 'f', 0);
  assert.ok(ms.every((m) => !perdio(m)));
  dmgPlayer(P, 20, 'f', 0);
  assert.deepEqual(
    ms.map((m) => perdio(m) > 0),
    [true, true, true, false],
  );
  assert.equal(eventos(h, 'oa'), 3);
  P.sh = P.tsh = 0;
  P.brq = 0;
  dmgPlayer(P, 20, 'f', 0);
  assert.equal(P.brq, 0); // sin escudo no carga
});

test('Filo de Peste: hasta 3 cargas de veneno y 15 % más en charcos', () => {
  const { h, P } = heroe('luchador', 'filop'),
    m = enemigo(h, 50),
    atk = pstats(P).atk;
  for (let i = 1; i <= 5; i++) {
    basico(m, P);
    assert.ok(Math.abs(m.vd - atk * 0.06 * Math.min(3, i)) < 1e-9);
  }
  const fuera = enemigo(h, 300),
    dentro = enemigo(h, -300);
  h.charcos = [{ x: dentro.x, y: dentro.y, r: 40 }];
  basico(fuera, P);
  basico(dentro, P);
  assert.equal(perdio(fuera), 100);
  assert.equal(perdio(dentro), 115);
});

test('Orbe de Singularidad: áreas 10 % más grandes que atraen a los comunes, no a los jefes', () => {
  const probar = (...lo) => {
    const { h, P } = heroe('mago', ...lo),
      r = 115,
      borde = enemigo(h, 300 + r * 1.05 + 14, 0, { r: 14 }),
      comun = enemigo(h, 380),
      jefe = enemigo(h, 300, 60);
    jefe.t = 'J';
    const y = jefe.y;
    cast(P, 'q', P.x + 300, P.y);
    return { borde, comun: comun.x - P.x, jefeQuieto: jefe.y === y };
  };
  const con = probar('orbes'),
    sin = probar();
  assert.ok(perdio(con.borde) > 0);
  assert.equal(perdio(sin.borde), 0);
  assert.equal(Math.round(con.comun), 335);
  assert.equal(sin.comun, 380);
  assert.ok(con.jefeQuieto);
});

test('Manto del Eco Nulo: esquivar avisa que el Destello se recarga, una vez cada 8 s', () => {
  const { h, P } = heroe('luchador', 'mantoe'),
    vida = P.hp;
  P.j = 1;
  dmgPlayer(P, 50, 'f', 0);
  dmgPlayer(P, 50, 'f', 0);
  assert.equal(P.hp, vida);
  assert.equal(eventos(h, 'oj'), 1);
  h.t += 8.1;
  alEsquivar(P);
  assert.equal(eventos(h, 'oj'), 2);
});

test('Guanteletes de Voltaje: suman velocidad de ataque y al quinto básico salta un rayo', () => {
  const { h, P } = heroe('luchador', 'guantesv'),
    m = enemigo(h, 50),
    [a, b, c] = [100, 150, 200].map((x) => enemigo(h, x)),
    base = pstats(P).as;
  for (let i = 0; i < 5; i++) {
    h.t += 0.5;
    basico(m, P);
  }
  assert.ok(Math.abs(pstats(P).as - base - 0.2) < 1e-9);
  assert.ok(perdio(a) > 0 && perdio(b) > 0);
  assert.equal(perdio(c), 0);
  P.bf.volt = 0;
  assert.equal(pstats(P).as, base);
});

test('Faja de Larva: esporas a baja vida una vez cada 45 s y pociones 25 % mejores', () => {
  const { h, P } = heroe('luchador', 'fajal'),
    m = enemigo(h, 100),
    mh = pstats(P).maxhp;
  P.hp = mh * 0.36;
  dmgPlayer(P, mh * 0.05, 't', 0);
  assert.ok(P.tsh > 0 && m.vn > 0 && m.slow > 0);
  assert.equal(eventos(h, 'oe'), 1);
  dmgPlayer(P, mh * 0.12, 't', 0);
  assert.equal(eventos(h, 'oe'), 1);
  usePot(P, 0);
  assert.ok(Math.abs(P.hotv - mh * 0.125) < 1e-9);
});

test('Anillo de Horizonte: proyectiles 10 % más lejos y menos costo de vida', () => {
  const llega = (rl, x, ...lo) => {
    const { h, P } = heroe(rl, ...lo),
      m = enemigo(h, 0, 0, { r: 10 });
    m.x = P.x + x;
    cast(P, 'q', P.x + 100, P.y);
    return perdio(m) > 0;
  };
  assert.ok(!llega('tirador', 730) && llega('tirador', 730, 'anilloh'));
  const cuesta = (...lo) => {
    const { P } = heroe('kael', ...lo);
    P.rk = [1, 0, 0, 0];
    const antes = P.hp,
      vida = pstats(P).maxhp;
    hostActions(P, { lo: undefined, act: [[1, 'q', P.x, P.y]] });
    return (antes - P.hp) / vida;
  };
  assert.ok(Math.abs(cuesta('anilloh') / cuesta() - 0.8) < 0.02);
  assert.equal(heroe('tirador', 'anilloh', 'orbes').P.ef.size, 2);
  assert.deepEqual(snap().eo, [3]);
});

test('Relicario de Ciclón: gastar energía da velocidad por 3 s, con tope', () => {
  const { P } = heroe('mago', 'relicario'),
    base = pstats(P).ms;
  P.rk = [1, 1, 1, 1];
  hostActions(P, { act: [[1, 'q', P.x, P.y]] });
  const gana = pstats(P).ms - base;
  assert.ok(gana > 0.04 && gana <= 0.12);
  P.en = 1e3;
  hostActions(P, { act: [[2, 'r', P.x, P.y]] });
  assert.ok(Math.abs(pstats(P).ms - base - 0.12) < 1e-9);
  P.bf.cicl = 0;
  assert.equal(pstats(P).ms, base);
});

test('Enfrentamiento: los efectos alcanzan a rivales, sin mover su posición ni golpear a su dueño', () => {
  siempre(0.5);
  const todos = { wm: [5, 0], lo: ['corazav', 'broquel', 'filop', 'guantesv', 'fajal'] },
    { h, P } = partida(jugador('luchador', todos), jugador('mago', { ...todos, lo: ['orbes'] }));
  h.mons = [];
  h.pl.forEach((Q) => (Q.lvl = 20));
  hostTick(0.01);
  const [, Q] = h.pl;
  h.mons = [];
  Object.assign(Q, { x: P.x + 60, y: P.y, hp: 1e4 });
  P.hp = 1e4;
  const sombra = (R) => ({ id: -1, pv: R, t: 'r', x: R.x, y: R.y, r: 20, hp: R.hp, mh: R.hp, stun: 0, slow: 0 });
  h.mons = [sombra(P), sombra(Q)];
  basico(h.mons[1], P);
  assert.ok(Q.hp < 1e4 && Q.psn > 0);
  assert.equal(P.hp, 1e4);
  const vida = Q.hp;
  P.tsh = 10;
  romperEscudos(P);
  assert.ok(Q.hp < vida);
  assert.equal(P.hp, 1e4);
  const x = P.x;
  cast(Q, 'q', P.x + 50, P.y);
  assert.equal(P.x, x);
});
