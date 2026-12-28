import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ajustarEnvio } from '../client/js/datos/ajustar-envio.js';
import { DIF } from '../client/js/dominio/mundos/dificultad.js';
import { sirveDeEscondite } from '../client/js/dominio/mundos/escondites.js';
import { WH, ZH } from '../client/js/dominio/mundos/mapa.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { RELIQUIA, RELIQUIAS, reliquiaDe, reliquiaDeMundo, textoBono } from '../client/js/dominio/mundos/reliquias.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import {
  cercaDeReliquia,
  pasoReliquia,
  ponerReliquia,
  reliquiaEscondida,
  reliquiaRecogida,
} from '../client/js/dominio/partida/reliquia.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { defProf, normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { coleccionReliquias } from '../client/js/dominio/perfil/reliquias.js';
import { deReliquia } from '../client/js/presentacion/hud/registro/textos.js';
import { crearEnciclopediaVM } from '../client/js/presentacion/menu/enciclopedia/viewmodel.js';
import { crearHistorialVM } from '../client/js/presentacion/menu/historial/viewmodel.js';
import { vistaResumen } from '../client/js/presentacion/resumen/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const mundo = (id) => WORLDS.findIndex((w) => w.id === id);
const mision = (id, roles = ['mago'], mapa = 0) => {
  semilla(3);
  return partida(...roles.map((rl) => jugador(rl, { wm: [mundo(id), mapa] })));
};
const recoger = (h, P = h.pl[0]) => {
  Object.assign(P, { x: h.reliquia.x, y: h.reliquia.y });
  pasoReliquia(h, h.pl);
};
// Lo que recibe otro jugador: el resumen después de viajar por la red.
const recibido = () => JSON.parse(JSON.stringify(snap()));
const cobrar = (p, g, resultado = 'Victoria', yo = 0) =>
  cobrarMision(p, { g, st: g.pl[yo], resultado, heroe: 'mago', gastados: [0, 0, 0, 0], ahora: 1, fecha: 'hoy' });

const MAPAS = WORLDS.flatMap((W, w) => (W.maps || []).map((mapa, m) => ({ W, w, mapa, m })));
for (const { W, w, mapa, m } of MAPAS)
  test(`${mapa.n}: ${reliquiaDe(w) ? 'una sola reliquia, escondida donde se puede llegar' : 'sin reliquia'}`, () => {
    const lugares = new Set();
    for (let s = 1; s <= 12; s++) {
      semilla(s);
      const { h } = partida(jugador('mago', { wm: [w, m] }));
      h.mid = `reliquia${s}`;
      ponerReliquia(h);
      if (!reliquiaDeMundo(W.id)) {
        assert.equal(h.reliquia, null);
        assert.equal(snap().rq, null);
        continue;
      }
      const { x, y } = h.reliquia;
      assert.ok(sirveDeEscondite(h.reliquia, h.mid, h.ch), `${x}, ${y}`);
      assert.ok(mapa.z < 2 || y > ZH, 'antes de la zona del jefe');
      assert.ok(y < WH);
      ponerReliquia(h);
      assert.deepEqual([h.reliquia.x, h.reliquia.y], [x, y], 'la misma misión la esconde en el mismo lugar');
      lugares.add(`${x},${y}`);
    }
    if (reliquiaDe(w)) assert.ok(lugares.size > 5, 'cambia de una misión a otra');
  });

test('hay una reliquia distinta para cada uno de los cinco mundos', () => {
  assert.deepEqual(RELIQUIAS.map((r) => r.mundo).sort(), ['carmesi', 'glaciar', 'peste', 'tormenta', 'vacio']);
  for (const campo of ['n', 'd']) assert.equal(new Set(RELIQUIAS.map((r) => r[campo])).size, 5);
  assert.equal(new Set(RELIQUIAS.map(textoBono)).size, 5);
});

test('se recoge al tocarla, una sola vez, durante la partida', () => {
  const { h, presencia } = mision('glaciar');
  h.gz = 2; // con los pasos abiertos
  hostTick(0.05);
  assert.equal(h.reliquia.de, -1);
  Object.assign(presencia[0], { x: h.reliquia.x + RELIQUIA.recoger + 5, y: h.reliquia.y });
  hostTick(0.05);
  assert.equal(h.reliquia.de, -1);
  Object.assign(presencia[0], { x: h.reliquia.x + 20 });
  hostTick(0.05);
  assert.equal(h.reliquia.de, 0);
  for (let k = 0; k < 5; k++) hostTick(0.05);
  assert.equal(h.sev.filter((e) => e[1] === 'lr').length, 1);
});

test('un caído no la recoge', () => {
  const { h, P } = mision('glaciar');
  P.dead = 1;
  recoger(h);
  assert.equal(h.reliquia.de, -1);
});

const ESTADISTICA = { ms: 'ms', hp: 'maxhp', as: 'as', cdr: 'cdr', ls: 'ls' };
for (const { mundo: id, n, bono } of RELIQUIAS)
  test(`${n}: su bono es para todo el equipo y no se repite`, () => {
    const { h } = mision(id, ['mago', 'tanque', 'tirador']),
      [, caido, salio] = h.pl;
    caido.dead = 1;
    salio.left = 1;
    const antes = h.pl.map(pstats),
      vida = h.pl.map((P) => P.hp);
    recoger(h);
    pasoReliquia(h, h.pl);
    const [[k, v]] = Object.entries(bono);
    h.pl.forEach((P, i) => {
      const sube = P.left ? 0 : v;
      assert.ok(Math.abs(pstats(P)[ESTADISTICA[k]] - antes[i][ESTADISTICA[k]] - sube) < 1e-9, P.nm);
    });
    assert.deepEqual(
      h.pl.map((P, i) => P.hp - vida[i]),
      [bono.hp || 0, 0, 0],
    );
  });

test('perfil: uno viejo o dañado se migra sin perder nada', () => {
  const viejo = { v: 2, name: 'Ana', gold: 850, items: { filo: 1 }, lo: ['filo'], wp: { glaciar: [1, 0, -1, -1, -1] } },
    p = normProf(structuredClone(viejo));
  assert.deepEqual(p.reli, {});
  assert.deepEqual([p.name, p.gold, p.items, p.lo, p.wp.glaciar], ['Ana', 850, { filo: 1 }, ['filo'], viejo.wp.glaciar]);
  assert.deepEqual(defProf().reli, {});
  for (const reli of [null, 7, 'x', [], [3]]) assert.deepEqual(normProf({ reli }).reli, {});
  const raro = { glaciar: 2.9, peste: -1, tormenta: 'x', vacio: '3', carmesi: Infinity, otro: 5 };
  assert.deepEqual(normProf({ reli: raro }).reli, { glaciar: 2, vacio: 3, carmesi: 9999 });
  const ida = normProf({ reli: { peste: 4 } });
  assert.deepEqual(normProf(JSON.parse(JSON.stringify(ida))).reli, { peste: 4 });
});

test('sala de cinco: todos reciben el hallazgo y lo cobran, casi sin agrandar el envío', () => {
  const { h } = mision('carmesi', ['mago', 'tanque', 'tirador', 'soporte', 'luchador']);
  const antes = recibido();
  assert.deepEqual(reliquiaEscondida(antes), { x: h.reliquia.x, y: h.reliquia.y });
  assert.equal(reliquiaRecogida(antes), null);
  assert.ok(JSON.stringify({ rq: antes.rq }).length < 24);

  recoger(h, h.pl[3]);
  const g = recibido();
  assert.equal(g.rq, 3);
  assert.equal(reliquiaEscondida(g), null);
  assert.equal(reliquiaRecogida(g).mundo, 'carmesi');
  assert.deepEqual(g.sev.at(-1).slice(1), ['lr', h.reliquia.x, h.reliquia.y, 3, 0]);
  // Aunque el aviso se pierda o el envío se recorte, el estado sigue diciendo que ya se recogió.
  assert.equal(ajustarEnvio(recibido(), 1).rq, 3);
  g.ps.forEach((_, yo) => {
    const p = normProf({});
    cobrar(p, g, 'Victoria', yo);
    assert.deepEqual(p.reli, { carmesi: 1 });
  });
});

test('recompensa: la primera vez da más oro, sube con la dificultad y al perder queda el 70 %', () => {
  const { h } = mision('peste'),
    p = normProf({ gold: 0 });
  assert.equal(cobrar(normProf({}), recibido()).reliquia, null, 'sin recogerla no hay recompensa');
  recoger(h);
  const g = recibido(),
    una = cobrar(p, g, 'Derrota');
  assert.deepEqual([una.reliquia.nueva, una.reliquia.oro, una.oroGanado], [true, RELIQUIA.oro.nueva, RELIQUIA.oro.nueva * 0.7]);
  const otra = cobrar(p, { ...g, df: 3 });
  assert.deepEqual([otra.reliquia.nueva, otra.reliquia.oro], [false, RELIQUIA.oro.repetida * DIF[3].gold]);
  assert.deepEqual(p.reli, { peste: 2 });
  const texto = (cobro) => vistaResumen({ g, yo: 0, resultado: 'Victoria', cobro, pvp: false, zonas: 3 }).texto;
  assert.match(texto(una), /Reliquia nueva en tu colección: Frasco del Primer Brote \(\+200 oro/);
  assert.match(texto(otra), /Reliquia encontrada: Frasco/);
});

test('la pista solo aparece al acercarse', () => {
  const lugar = { x: 500, y: 500 };
  assert.ok(cercaDeReliquia(lugar, { x: 500 + RELIQUIA.pista - 1, y: 500 }));
  assert.ok(!cercaDeReliquia(lugar, { x: 500 + RELIQUIA.pista + 1, y: 500 }));
});

test('aviso, enciclopedia e historial muestran lo descubierto', () => {
  const reliquia = reliquiaDeMundo('glaciar');
  assert.equal(
    deReliquia({ reliquia, jugador: 'Ana' }).texto,
    'Ana encontró la reliquia Corazón de Eco. Todo el equipo gana +5 % de velocidad de movimiento en esta misión.',
  );
  assert.match(deReliquia({ reliquia, jugador: '' }).texto, /^Encontraste la reliquia Corazón/);
  const p = normProf({ reli: { glaciar: 2, vacio: 1 } }),
    enc = crearEnciclopediaVM({ leer: () => p, leerCombinaciones: () => [] });
  enc.abrir('rel');
  const s = enc.estado();
  assert.equal(s.abierta, 'rel');
  assert.deepEqual(s.reliquias, coleccionReliquias(p));
  assert.deepEqual(
    s.reliquias.map((r) => r.veces),
    [2, 0, 0, 1, 0],
  );
  assert.equal(
    crearHistorialVM({ leer: () => p })
      .estado()
      .totales.find((t) => t.n === 'Reliquias').v,
    '2/5',
  );
});
