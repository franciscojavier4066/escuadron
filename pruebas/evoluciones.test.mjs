import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { EVOLUCIONES, OFERTA_EVOLUCION, RECETAS } from '../client/js/dominio/partida/evoluciones-catalogo.js';
import { SVE, SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { PODER } from '../client/js/dominio/partida/pasivas-evolucionadas.js';
import { svI, svLeSirve, svLibres, svOffer, svPick, svTick, svWorld } from '../client/js/dominio/partida/pasivas.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { vistaBarra } from '../client/js/presentacion/hud/barra/viewmodel.js';
import { crearCombinacionesVM } from '../client/js/presentacion/hud/combinaciones/viewmodel.js';
import { crearEleccionVM } from '../client/js/presentacion/hud/eleccion/viewmodel.js';
import { ICONOS_EVOLUCION } from '../client/js/presentacion/graficos/evoluciones-iconos.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const N = (id) => SVP.findIndex((s) => s.id === id);
const idDe = (oferta) => EVOLUCIONES[RECETAS[oferta - OFERTA_EVOLUCION].u].id;
// Partida con esas pasivas en nivel III, menos la última, que está en II y se ofrece para subirla.
function casi(ids, nivel = 3) {
  semilla(6);
  const j = partida(jugador('mago'));
  svI(j.P);
  j.P.sv = Object.fromEntries(ids.map((id, k) => [N(id), k === ids.length - 1 ? 2 : nivel]));
  j.P.se = SVE.flatMap((E, e) => (j.P.sv[E.a] >= 3 && j.P.sv[E.b] >= 3 ? [e] : []));
  j.P.so = [N(ids.at(-1))];
  return j;
}
const cuatro = (visita, desde = 0, lleva = []) => {
  if (lleva.length === 4) return visita(lleva);
  for (let i = desde; i < SVP.length; i++) cuatro(visita, i + 1, [...lleva, i]);
};

test('cada evolución tiene id propio, icono, reglas y al menos una receta', () => {
  const ids = EVOLUCIONES.map((E) => E.id);
  assert.equal(new Set([...ids, ...SVE.map((E) => E.id)]).size, ids.length + SVE.length);
  EVOLUCIONES.forEach((E, u) => {
    assert.ok(RECETAS.some((R) => R.u === u) && PODER[E.id], E.id);
    assert.match(ICONOS_EVOLUCION[u], /M\d \d/);
  });
  for (const R of RECETAS) assert.ok(SVP[R.a] && SVP[R.b] && R.a !== R.b);
  // Las recetas de siempre conservan su número: es lo que viaja por la red.
  const primeras = RECETAS.filter((R) => R.a < 12 && R.b < 12);
  assert.deepEqual(RECETAS.slice(0, primeras.length), primeras);
});

test('con cualquier grupo de 4 pasivas al máximo hay una evolución', () => {
  cuatro((ids) => {
    const j = casi(ids.map((i) => SVP[i].id));
    svPick(j.P, 0);
    assert.ok(j.P.so?.[0] >= OFERTA_EVOLUCION, ids.map((i) => SVP[i].id).join());
  });
});

test('no evoluciona si falta subir una o queda un espacio libre', () => {
  const { P } = casi(['iman', 'corazon', 'bola', 'estrella']);
  P.so = null;
  svOffer(P);
  assert.deepEqual(P.so, [N('estrella')]);
  const libre = casi(['iman', 'corazon', 'estrella']);
  svPick(libre.P, 0);
  assert.equal(libre.P.so, null);
  assert.ok(svLibres(libre.P).length);
});

test('al completar todas se ofrece la evolución, y juntarla gasta las dos pasivas', () => {
  const { P } = casi(['iman', 'corazon', 'bola', 'estrella']);
  svPick(P, 0);
  assert.deepEqual(P.so.map(idDe).sort(), ['cataclismo', 'fenix']);
  svPick(P, P.so.map(idDe).indexOf('fenix'));
  assert.equal(P.so, null);
  assert.ok(svLeSirve(P));
  svOffer(P); // otro «?»
  assert.deepEqual(P.so.map(idDe), ['cataclismo']);
  svPick(P, 0);
  assert.equal(svLeSirve(P), false);
  const oro = P.gold;
  svOffer(P);
  assert.equal(P.so, null);
  assert.ok(P.gold > oro);
});

test('una combinación evoluciona y deja su lugar', () => {
  const { P } = casi(['hielo', 'chispa', 'luz', 'onda']);
  assert.deepEqual(P.se, [1]);
  svPick(P, 0);
  assert.deepEqual(P.so.map(idDe), ['cero']);
  svPick(P, 0);
  assert.deepEqual([P.se, P.su.length], [[], 1]);
});

test('un «?» recogido mientras elige no se pierde', () => {
  const { P } = casi(['iman', 'corazon', 'bola', 'estrella']);
  P.sq = 1;
  svPick(P, 0);
  svPick(P, 0);
  assert.equal(P.so.length, 1);
  assert.equal(P.sq, 0);
  svPick(P, 0);
  assert.equal(P.su.length, 2);
});

// Daño por segundo a 8 enemigos cercanos y vida curada, con esas dos pasivas unidas o evolucionadas.
function medir(R, evoluciona, nivel = 3) {
  semilla(7);
  const { h, P } = partida(
    jugador('mago', {
      pas: [
        [R.a, nivel],
        [R.b, nivel],
      ],
    }),
  );
  if (evoluciona) {
    P.su = [RECETAS.indexOf(R)];
    P.se = [];
  }
  P.hp = 1;
  h.mons = [];
  for (let k = 0; k < 8; k++) {
    spawnMon('m');
    const a = k * 0.785,
      r = [105, 50, 30, 70][k % 4];
    Object.assign(h.mons.at(-1), { x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, hp: 1e7, mh: 1e7 });
  }
  for (let t = 0; t < 15; t += 0.05) {
    h.t += 0.05;
    svTick(P, 0.05, h);
    svWorld(h, 0.05);
  }
  return { dano: h.mons.reduce((s, m) => s + 1e7 - m.hp, 0), vida: P.hp, escudo: P.tsh || 0 };
}
test('cada evolución pega mucho más que sus dos pasivas, y más con niveles comprados', () => {
  for (const R of RECETAS) {
    const { id } = EVOLUCIONES[R.u],
      antes = medir(R, false),
      despues = medir(R, true);
    assert.ok(despues.dano > antes.dano * 1.35, `${id} de ${SVP[R.a].id}+${SVP[R.b].id}: ${antes.dano} → ${despues.dano}`);
    assert.ok(medir(R, true, 5).dano > despues.dano, id);
    if (id === 'fenix') assert.ok(despues.vida > antes.vida && despues.escudo > antes.escudo);
  }
});

test('viaja por la red, ocupa dos espacios y la oferta dice de qué dos sale', () => {
  const { P } = casi(['hielo', 'chispa', 'luz', 'onda']);
  svPick(P, 0);
  const p = () => leerJugador(JSON.parse(JSON.stringify(snap().pl[0]))).pasivas,
    s = crearEleccionVM({ leer: p, enviar() {} }).estado();
  assert.equal(s.evolucion, true);
  assert.deepEqual([s.opciones[0].n, s.opciones[0].nota], ['Cero absoluto', 'Fragmento de hielo + Chispa loca']);
  svPick(P, 0);
  const b = vistaBarra({
    G: snap(),
    idx: 0,
    heroe: { y: 6000, cds: { q: 0, w: 0, e: 0, r: 0 }, jcd: 0, hech: ['destello', ''], hcd: {} },
    yo: { rl: 'mago', lo: [] },
    recarga: () => 1,
  }).pasivas;
  assert.deepEqual([b.supremas.map((E) => E.id), b.evoluciones, b.sueltas.length, b.libres], [['cero'], [], 2, 0]);
  assert.deepEqual(snap().so[0][4], [1]);
});

test('el diccionario la oculta hasta conseguirla y la guarda en el perfil', () => {
  let comb = [];
  const vm = crearCombinacionesVM({ leer: () => comb, guardar: (c) => (comb = c) }),
    texto = JSON.stringify(vm.estado().evoluciones);
  for (const E of EVOLUCIONES) assert.ok(!texto.includes(E.n));
  const receta = RECETAS.findIndex((R) => EVOLUCIONES[R.u].id === 'fenix');
  assert.deepEqual(vm.observarEvoluciones([receta, receta + 1, 999, null]), ['Corazón de fénix']);
  assert.deepEqual(vm.observarEvoluciones([receta]), []);
  assert.deepEqual(normProf({ comb }).comb, ['fenix']);
  const { filas, descubiertas } = vm.estado().evoluciones;
  assert.equal(descubiertas, 1);
  assert.equal(filas.find((f) => f.descubierta).de.length, 9);
  for (const x of [undefined, 0, 'x']) assert.deepEqual(vm.observarEvoluciones(x), []);
});
