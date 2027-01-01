import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avanceEnPartida, impedimento } from '../client/js/dominio/encargos/avance.js';
import {
  ENCARGO,
  ENCARGOS,
  NIVELES_ENCARGO,
  delNivel,
  textoEncargo,
  textosPremio,
} from '../client/js/dominio/encargos/catalogo.js';
import { MASCOTAS } from '../client/js/dominio/mascotas/catalogo.js';
import { CURM } from '../client/js/dominio/mundos/mapa.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { openChest } from '../client/js/dominio/partida/botin.js';
import { endHost, entrarGuarida } from '../client/js/dominio/partida/crear.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { pasoTiempo } from '../client/js/dominio/partida/tiempo.js';
import { alternarEncargo, cambiarEncargos, cobrarEncargo } from '../client/js/dominio/perfil/encargos.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { crearAvisosEncargoVM, vistaEncargo } from '../client/js/presentacion/hud/encargo/viewmodel.js';
import { crearEncargosVM } from '../client/js/presentacion/menu/encargos/viewmodel.js';
import { vistaResumen } from '../client/js/presentacion/resumen/viewmodel.js';
import { enemigo, jugador, partida, semilla } from './ayudas.mjs';

const MAPAS = WORLDS.flatMap((W, w) => (W.maps || []).map((mapa, m) => ({ w, m, mapa })));
const con = (id, mas = {}) => {
  const p = normProf({ gold: 1000, ...mas });
  p.encg.oferta[ENCARGO[id].nivel - 1] = id;
  p.encg.toma = id;
  return p;
};
const mision = (df = 0, wm = [0, 0]) => {
  semilla(3);
  return partida(jugador('luchador', { df, wm }));
};
const cobrar = (p, resultado, g = snap()) =>
  cobrarMision(p, { g, st: g.pl[0], resultado, heroe: 'luchador', gastados: [0, 0, 0, 0], ahora: 1, fecha: '' });

test('cada nivel tiene varios encargos, con nombre propio, y más estrellas dan más oro', () => {
  assert.equal(new Set(ENCARGOS.map((E) => E.id)).size, ENCARGOS.length);
  assert.equal(new Set(ENCARGOS.map((E) => E.n)).size, ENCARGOS.length);
  const oros = NIVELES_ENCARGO.map((n) => delNivel(n).map((E) => E.premio.oro));
  oros.forEach((o, i) => {
    assert.ok(o.length >= 2);
    if (i) assert.ok(Math.min(...o) > Math.max(...oros[i - 1]));
  });
});

test('los textos salen completos', () => {
  for (const E of ENCARGOS)
    assert.doesNotMatch([textoEncargo(E), ...textosPremio(E.premio)].join(' '), /undefined|NaN|false/, E.id);
  assert.equal(textoEncargo(ENCARGO.caza3), 'Derrota a 600 enemigos y gana en Difícil o más.');
  assert.equal(textoEncargo(ENCARGO.gana4), 'Gana en Diabólico.');
});

test('los huevos, piedras y gemas solo se ganan desde Difícil', () => {
  for (const E of ENCARGOS) if (E.premio.huevo || E.premio.piedra || E.premio.gemas) assert.ok(E.df >= 1 && E.gana, E.id);
});

test('todo encargo se puede cumplir en algún mapa, y donde se ofrece hay lo que pide', () => {
  for (const E of ENCARGOS) {
    const sirven = MAPAS.filter(({ w, m }) => !impedimento(E, { w, m, df: 3 }));
    assert.ok(sirven.length, E.id);
    assert.ok(sirven.every(({ mapa }) => !mapa.pvp));
    for (const { w, m } of sirven) {
      const { h } = mision(0, [w, m]),
        [clave, n] = E.meta || [];
      if (clave === 'cofres') assert.ok(h.ch.length >= n, `${E.id} en ${CURM.w}.${CURM.m}: ${h.ch.length}`);
      if (clave === 'subjefes') assert.ok(h.pk.filter((k) => k.sub).length >= n, `${E.id} en ${w}.${m}`);
      if (clave === 'reliquias') assert.ok(h.reliquia, `${E.id} en ${w}.${m}`);
      if (E.sinFuria) assert.ok(snap().tl > 0, `${E.id} en ${w}.${m}`);
    }
  }
});

test('un perfil viejo o dañado recibe los cuatro encargos y ninguno aceptado', () => {
  const nuevo = normProf({}).encg;
  assert.deepEqual(nuevo, { oferta: NIVELES_ENCARGO.map((n) => delNivel(n)[0].id), toma: '', hechos: 0 });
  for (const mal of [null, 5, [], { oferta: 'x', toma: 'caza1x' }, { oferta: ['gana4', '__proto__'], toma: 'gana4', hechos: -3 }])
    assert.deepEqual(normProf({ encg: mal }).encg, nuevo);
  const p = con('cofres2');
  assert.deepEqual(normProf(JSON.parse(JSON.stringify(p))).encg, p.encg);
});

test('se acepta uno a la vez, y otro toque lo deja', () => {
  const p = normProf({}),
    [a, b] = p.encg.oferta;
  assert.ok(alternarEncargo(p, a) && alternarEncargo(p, b));
  assert.equal(p.encg.toma, b);
  alternarEncargo(p, b);
  assert.equal(p.encg.toma, '');
  assert.equal(alternarEncargo(p, 'gana4'), false);
});

test('por oro llegan otros del mismo nivel, pero el aceptado se queda', () => {
  const p = con('caza1', { gold: 150 }),
    antes = p.encg.oferta.slice();
  assert.ok(cambiarEncargos(p));
  assert.equal(p.gold, 50);
  assert.equal(p.encg.oferta[0], 'caza1');
  p.encg.oferta.slice(1).forEach((id, i) => {
    assert.notEqual(id, antes[i + 1]);
    assert.equal(ENCARGO[id].nivel, i + 2);
  });
  assert.equal(cambiarEncargos(p), false);
});

test('el de enemigos se cumple contando, y paga aunque se pierda', () => {
  const { h, P } = mision(),
    p = con('caza1', { ach: { k100: 1 } }); // ese logro también daría oro
  P.kills = 149;
  assert.deepEqual(vistaEncargo(ENCARGO.caza1, snap(), snap().pl[0]), { texto: '📋 Enemigos 149/150', estado: 'va' });
  killMon(enemigo(h, P, 50), P);
  assert.equal(vistaEncargo(ENCARGO.caza1, snap(), snap().pl[0]).estado, 'listo');
  P.gold = 0;
  const c = cobrar(p, 'Derrota');
  assert.ok(c.encargo.cumplido);
  assert.equal(p.gold, 1200);
  assert.deepEqual([p.encg.toma, p.encg.hechos], ['', 1]);
  assert.notEqual(p.encg.oferta[0], 'caza1');
});

test('sin cumplirlo no paga y sigue aceptado', () => {
  mision(1);
  const p = con('gana2');
  assert.equal(cobrar(p, 'Derrota').encargo.cumplido, false);
  assert.deepEqual([p.encg.toma, p.encg.hechos], ['gana2', 0]);
  assert.ok(cobrar(p, 'Victoria').encargo.cumplido);
});

test('la dificultad, caer y la furia final cuentan', () => {
  const ver = (id, df, preparar = () => {}) => {
    const { h, P } = mision(df);
    preparar(h, P);
    return avanceEnPartida(ENCARGO[id], snap(), snap().pl[0], true);
  };
  assert.match(ver('intacto3', 0).fallo, /Difícil o más/);
  assert.ok(ver('intacto3', 1).cumplido && ver('intacto3', 3).cumplido);
  assert.equal(ver('intacto3', 1, (_, P) => (P.st = { f: 0, m: 0, t: 0, dt: 0, hl: 0, sh: 0, d: 1 })).fallo, 'ya caíste');
  const furia = (h, P) => {
    h.t = h.limite + 1;
    pasoTiempo(h, [P], 0.1);
  };
  assert.ok(ver('rapido3', 1).cumplido);
  assert.equal(ver('rapido3', 1, furia).fallo, 'empezó la furia');
});

test('los cofres que abre el equipo cuentan para todos', () => {
  semilla(3);
  const { h } = partida(jugador('luchador'), jugador('tanque'));
  h.ch.slice(0, 2).forEach(openChest);
  for (const st of snap().pl) assert.ok(avanceEnPartida(ENCARGO.cofres1, snap(), st).cumplido);
});

test('entrar a la Catacumba conserva el avance y cuenta como partida ganada', () => {
  const { h } = mision(1, [0, 4]);
  openChest(h.ch[0]);
  entrarGuarida(h);
  h.t = h.limite + 1;
  pasoTiempo(h, h.pl, 0.1);
  endHost(0);
  const p = con('rapido3');
  assert.equal(snap().ec[0], 1);
  assert.ok(cobrar(p, 'Derrota').encargo.cumplido);
});

test('cada recompensa llega al perfil', () => {
  for (const E of ENCARGOS) {
    semilla(5);
    const p = con(E.id),
      antes = structuredClone(p),
      g = { wd: 0, mp: 4, df: 3, ec: [9, 0], rq: 0 },
      st = [];
    if (E.id === 'reliquia3') g.wd = WORLDS.findIndex((W) => W.id === 'glaciar');
    st[2] = 20;
    st[13] = 999;
    st[35] = [9, 9];
    const { cumplido, suerte } = cobrarEncargo(p, { g, st, gano: true, heroe: 'mago' }),
      d = E.premio;
    assert.ok(cumplido, E.id);
    assert.equal(p.gold - antes.gold, d.oro);
    assert.equal(p.masc.alimento - antes.masc.alimento, d.alimento || 0);
    assert.equal(p.masc.gemas - antes.masc.gemas, d.gemas || 0);
    assert.equal(p.masc.huevos.length, d.huevo || 0);
    assert.equal((p.esc || 0) - (antes.esc || 0), d.escamas || 0);
    assert.equal((p.pie || 0) - (antes.pie || 0), d.pieles || 0);
    if (d.mat) assert.equal(p.mat[d.mat[0]], d.mat[1]);
    assert.equal(
      Object.values(p.gm).reduce((a, b) => a + b, 0),
      d.piedra || 0,
    );
    if (d.objeto) assert.equal(p.items[suerte.objeto.it.id].q, d.objeto);
    assert.deepEqual(normProf(JSON.parse(JSON.stringify(p))).encg, p.encg);
  }
});

test('el huevo nunca es repetido; con todas las mascotas da gemas', () => {
  const tiene = Object.fromEntries(MASCOTAS.slice(1).map((M) => [M.mundo, { nv: 1, com: 100 }])),
    p = con('jefe4', { masc: { tiene } }),
    g = { wd: 0, mp: 4, df: 2 },
    st = [];
  st[35] = [0, 1];
  assert.equal(cobrarEncargo(p, { g, st, gano: true, heroe: 'mago' }).suerte.huevo, MASCOTAS[0]);
  Object.assign(p.encg, { oferta: ['caza1', 'caza2', 'intacto3', 'jefe4'], toma: 'jefe4' });
  assert.equal(cobrarEncargo(p, { g, st, gano: true, heroe: 'mago' }).suerte.gemas, 3);
  assert.equal(p.masc.huevos.length, 1);
});

test('en Enfrentamiento no se cobra ni se ve', () => {
  const w = WORLDS.findIndex((W) => W.id === 'arena');
  const { P } = mision(0, [w, 0]);
  P.kills = 500;
  const g = { ...snap(), pw: 'p0' };
  assert.equal(cobrar(con('caza1'), 'Victoria', g).encargo.cumplido, false);
  assert.equal(vistaEncargo(ENCARGO.caza1, g, g.pl[0]).texto, '');
});

test('avisa una vez al cumplirse, y el resumen dice qué tocó', () => {
  const vm = crearAvisosEncargoVM(),
    E = ENCARGO.caza1;
  assert.equal(vm.revisar('m1', E, { estado: 'va' }), null);
  assert.match(vm.revisar('m1', E, { estado: 'listo' }).texto, /200 de oro/);
  assert.equal(vm.revisar('m1', E, { estado: 'listo' }), null);
  assert.equal(vm.revisar('m1c', E, { estado: 'listo' }), null);
  assert.ok(vm.revisar('m2', E, { estado: 'listo' }));
  mision(1);
  const g = snap(),
    cobro = cobrar(con('intacto3'), 'Victoria', g),
    ver = (c) => vistaResumen({ g, yo: 0, resultado: 'Victoria', cobro: c, pvp: false, zonas: 3, enSala: false }).encargo.texto;
  assert.match(ver(cobro), /Cumpliste «Voluntad de hierro».*Te tocó: Piedra de/);
  assert.match(ver({ ...cobro, encargo: { E, cumplido: false, fallo: '', suerte: {} } }), /Sigue aceptado/);
});

test('el menú avisa si con lo elegido no se puede, y repinta al aceptar', () => {
  const p = normProf({ gold: 0 });
  let guardados = 0;
  const yo = { wm: [0, 0], df: 0 },
    vm = crearEncargosVM({ leer: () => p, guardar: () => guardados++, leerSala: () => ({ yo, miId: 'a', listos: [] }) }),
    carta = (n) => vm.estado().cartas[n - 1];
  assert.match(carta(3).aviso, /pide Difícil/);
  assert.match(carta(4).aviso, /mapa con Jefe/);
  Object.assign(yo, { wm: [0, 4], df: 2 });
  assert.deepEqual([carta(3).aviso, carta(4).aviso], ['', '']);
  assert.match(vm.alternar(carta(4).id), /Aceptaste/);
  assert.ok(carta(4).tomada);
  assert.equal(vm.cambiar(), '');
  assert.equal(guardados, 1);
});

test('el renglón de la partida dice qué falta', () => {
  const g = { wd: 0, mp: 4, df: 3 },
    ver = (id, vencidos = []) => vistaEncargo(ENCARGO[id], g, Object.assign([], { 35: vencidos })).texto;
  assert.equal(ver('leyenda4'), '📋 Vence al jefe y gana sin caer');
  assert.equal(ver('jefe4', [0, 1]), '📋 ✓ Vence al jefe y gana');
  assert.equal(ver('rapido2', [1]), '📋 Subjefes 1/2 y gana antes de la furia');
  assert.equal(ver('intacto4'), '📋 Gana sin caer');
});
