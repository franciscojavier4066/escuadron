import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WW } from '../client/js/dominio/comun/constantes.js';
import { GUARIDAS, guaridaDe, guaridaTras } from '../client/js/dominio/mundos/guaridas.js';
import { CURM, WH, mapOf } from '../client/js/dominio/mundos/mapa.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { inRiver } from '../client/js/dominio/mundos/rios.js';
import { enGrieta } from '../client/js/dominio/mundos/terreno/grietas.js';
import { JEFES, SUBJEFES } from '../client/js/dominio/mundos/vigilia/reserva.js';
import { idec } from '../client/js/dominio/objetos/calidad.js';
import { ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { entrarGuarida } from '../client/js/dominio/partida/crear.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { spawnMon, wakePacks } from '../client/js/dominio/partida/grupos.js';
import { MAYORES } from '../client/js/dominio/partida/guaridas/jefes.js';
import { pasoNave } from '../client/js/dominio/partida/nave.js';
import { enCharco } from '../client/js/dominio/partida/peste/charcos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { nombreMapa } from '../client/js/dominio/perfil/recompensas.js';
import { crearBajarVM } from '../client/js/presentacion/hud/bajar/viewmodel.js';
import { textoObjetivo } from '../client/js/presentacion/hud/barra/objetivo.js';
import { jugador, partida, semilla, siempre } from './ayudas.mjs';

const CON_GUARIDA = WORLDS.flatMap((w, i) => (GUARIDAS[w.id] ? [[w.id, i]] : []));
const NUEVAS = CON_GUARIDA.filter(([id]) => id !== 'ceniza');

// Vence al jefe final del mapa `m` (si no se dice, el último).
function vencer(w, { df = 1, m = WORLDS[w].maps.length - 1, mas = [], x = WW / 2, y = 500 } = {}) {
  const juego = partida(jugador('tanque', { wm: [w, m], df }), ...mas.map((rl) => jugador(rl, { wm: [w, m], df }))),
    { h } = juego;
  Object.assign(h, { mons: [], pk: [], meteo: null, gz: 9 });
  spawnMon(WORLDS[w].maps[m].bt || 'J');
  const jefe = Object.assign(h.mons.at(-1), { fin: 1, x, y });
  killMon(jefe, h.pl[0]);
  return { ...juego, h };
}

test('todos los mundos con jefe final tienen guarida, menos la Torre y el Bastión de la Vigilia', () => {
  const conJefe = WORLDS.filter((w) => w.maps?.at(-1).boss).map((w) => w.id);
  assert.deepEqual(conJefe.filter((id) => !GUARIDAS[id]).sort(), ['abismo']);
  for (const id of Object.keys(GUARIDAS)) assert.ok(conJefe.includes(id), id);
});

test('el portal se abre solo en el último mapa y desde Difícil', () => {
  semilla(3);
  for (const [id, w] of CON_GUARIDA) {
    assert.ok(!vencer(w, { df: 0 }).h.pt, id + ' en Normal');
    for (const df of [1, 2, 3]) assert.ok(vencer(w, { df }).h.pt, id + ' ' + df);
    assert.ok(!guaridaTras(w, 0) && guaridaTras(w, WORLDS[w].maps.length - 1));
  }
});

test('esperar en el portal no quita vida: nunca cae en un río, un charco, una grieta ni una roca', () => {
  for (const [id, w] of CON_GUARIDA)
    for (let n = 0; n < 40; n++) {
      semilla(900 + n);
      const { h } = vencer(w, { y: 360 + (n % 5) * 150 }),
        { x, y } = h.pt;
      assert.ok(x >= 200 && x <= WW - 200 && y >= 200 && y <= WH - 200, id);
      assert.ok(Math.hypot(x - h.ex.x, y - h.ex.y) >= 300, 'no se encima con la nave');
      assert.ok(
        mapOf(h.mid).every((o) => Math.hypot(o.x - x, o.y - y) > o.r + 40),
        `${id} ${n}: roca`,
      );
      for (let a = 0; a < 6.28; a += 0.5) {
        const px = x + Math.cos(a) * 70,
          py = y + Math.sin(a) * 70;
        assert.ok(!inRiver(px, py) && !enCharco(h, px, py) && !enGrieta(h.mid, px, py), `${id} ${n}: peligro`);
      }
    }
});

test('al entrar todos se pasa a la guarida, con su jefe y sin restos del mapa anterior', () => {
  for (const [id, w] of CON_GUARIDA) {
    semilla(20 + w);
    const { h, presencia } = vencer(w, { mas: ['mago'] }),
      A = GUARIDAS[id];
    assert.match(textoObjetivo(snap(), 0, 500), new RegExp(A.n));
    Object.assign(h, { charcos: [{ x: 1, y: 1, r: 9, t: 9 }], vacios: [{ x: 1, y: 1, r: 9, t: 9 }] });
    h.ex.t = 3;
    Object.assign(h.pl[0], h.pt);
    assert.ok(!pasoNave(h, 0.01) && !h.cat, 'falta uno');
    Object.assign(h.pl[1], h.pt);
    assert.ok(pasoNave(h, 0.01));
    assert.equal(h.cat, 1);
    assert.equal(CURM.guarida, A);
    assert.deepEqual([h.ex, h.pt, h.charcos, h.vacios], [null, null, null, null]);
    assert.equal(nombreMapa(snap()), A.n);
    assert.equal(presencia.length, 2);
    // Despierta a su jefe.
    h.t = 20;
    h.gz = 1;
    h.pk = h.pk.filter((p) => p.boss);
    Object.assign(h.pl[0], { x: h.pk[0].x, y: h.pk[0].y + 200 });
    wakePacks(h, h.pl);
    const jefe = h.mons.find((m) => m.fin);
    assert.equal(jefe.t, A.bt);
    assert.match(textoObjetivo(snap(), 0, 500), /Busca y derrota (al|a la) /);
    killMon(jefe, h.pl[0]);
    assert.ok(h.ex && !h.pt, 'dentro ya no se abre otro portal');
  }
});

test('el jefe mayor es más fuerte que el jefe final de su mundo y cuenta para sus logros', () => {
  for (const [id, w] of NUEVAS) {
    const M = MON[GUARIDAS[id].bt],
      F = MON[WORLDS[w].maps.at(-1).bt];
    assert.ok(M.hp > F.hp && M.dmg > F.dmg, M.n);
    assert.ok(M.logro && M.mayor && M.mundo === id);
    assert.ok(MAYORES[GUARIDAS[id].bt]);
    assert.ok(!JEFES.includes(GUARIDAS[id].bt) && !SUBJEFES.includes(GUARIDAS[id].bt), 'no sale en la Vigilia');
  }
});

test('ningún ataque de un jefe mayor pasa de lo que cabe en la red', () => {
  semilla(5);
  for (const [id, w] of NUEVAS) {
    const { h, P } = vencer(w, { mas: ['mago', 'soporte', 'sable', 'kael'] });
    entrarGuarida(h);
    h.mons = [];
    spawnMon(GUARIDAS[id].bt);
    const m = Object.assign(h.mons[0], { x: 1200, y: 700, fin: 1 });
    Object.assign(P, { x: 1300, y: 1000 });
    const { lista, furia } = MAYORES[m.t];
    for (const ataque of [...lista, ...furia]) {
      h.aw = [];
      h.ep = [];
      ataque(h, m, P, h.pl);
      assert.ok(h.aw.length <= 24 && h.ep.length <= 24, `${m.t}: ${h.aw.length} zonas, ${h.ep.length} proyectiles`);
    }
  }
});

test('tesoro: materiales para todos y, con suerte, un objeto propio del mundo para cada uno', () => {
  for (const [id, w] of NUEVAS) {
    semilla(70 + w);
    const { h } = vencer(w, { df: 3, mas: ['mago'] }),
      T = GUARIDAS[id].tesoro;
    entrarGuarida(h);
    h.mons = [];
    spawnMon(GUARIDAS[id].bt);
    const antes = h.pl.map((P) => [[...(P.mat || [0, 0, 0, 0])], P.pie || 0]);
    siempre(0.1);
    h.dr = [];
    killMon(Object.assign(h.mons[0], { fin: 1, x: 1200, y: 700 }), h.pl[0]);
    const [cual, cuantos] = MON[GUARIDAS[id].bt].mat;
    h.pl.forEach((P, i) => {
      assert.equal(P.mat[cual] - antes[i][0][cual], cuantos[3]);
      assert.equal((P.pie || 0) - antes[i][1], T.pieles?.[3] || 0);
      const suyos = h.dr.filter((d) => d.t === 'i' && d.o === i).map((d) => ITEMS[idec(d.v).i]);
      assert.ok(
        suyos.some((it) => (T.objeto ? it.mundo === id : it.set === 'hielo')),
        id + ' ' + i,
      );
    });
  }
});

test('el aviso de la nave dice a dónde lleva el portal', () => {
  const vm = crearBajarVM({
    leer: () => ({ nave: [0, 0, 5, -1, 4], portal: guaridaDe(NUEVAS[0][1]).la, aBordo: 1, jugando: true }),
    enviar() {},
  });
  assert.match(vm.estado().texto, /Para ir a la Ciénaga Madre/);
});
