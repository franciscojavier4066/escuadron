import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENER } from '../client/js/dominio/heroes/energia.js';
import { ROLE_IDS } from '../client/js/dominio/heroes/heroes.js';
import { HABILIDADES, KITS, TECLAS } from '../client/js/dominio/heroes/kits/index.js';
import { H } from '../client/js/dominio/partida/estado.js';
import { leerLance } from '../client/js/dominio/partida/habilidades/avisar.js';
import { EFECTOS, preparar } from '../client/js/dominio/partida/habilidades/lanzar.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { ICONOS_HABILIDAD } from '../client/js/presentacion/graficos/habilidades/index.js';
import { descripcionHabilidad } from '../client/js/presentacion/hud/descripcion/viewmodel.js';
import { crearEnciclopediaVM } from '../client/js/presentacion/menu/enciclopedia/viewmodel.js';
import { crearHeroeVM } from '../client/js/presentacion/menu/heroe/viewmodel.js';
import { enemigo, jugador, partida } from './ayudas.mjs';

const distintos = (lista) => assert.equal(new Set(lista).size, lista.length, 'hay repetidos');

test('los 10 héroes tienen sus cuatro habilidades y ninguna se repite', () => {
  assert.deepEqual(Object.keys(KITS).sort(), [...ROLE_IDS].sort());
  for (const rl of ROLE_IDS) assert.deepEqual(Object.keys(KITS[rl]), TECLAS);
  assert.equal(HABILIDADES.length, 40);
  for (const campo of ['id', 'n', 'd']) distintos(HABILIDADES.map((h) => h[campo]));
});
test('cada una explica qué hace y ningún dato queda sin llenar', () => {
  for (const h of HABILIDADES) {
    assert.ok(h.d.length >= 60, `${h.id}: descripción corta`);
    assert.doesNotMatch(h.d, /undefined|NaN|\d\.\d{3,}/, h.id);
  }
});
test('recargas, costos y anticipación tienen valores válidos', () => {
  for (const h of HABILIDADES) {
    assert.ok(h.prep >= 0.15 && h.prep <= 0.35, `${h.id}: anticipación ${h.prep}`);
    assert.ok(h.k === 'r' ? h.cd >= 30 : h.cd >= 3 && h.cd <= 25, `${h.id}: recarga ${h.cd}`);
    assert.ok((h.en || 0) > 0 || h.vida > 0, `${h.id}: gratis`);
    assert.ok(h.vida < 0.2, `${h.id}: cuesta demasiada vida`);
  }
  for (const rl of ROLE_IDS)
    for (const k of TECLAS)
      assert.ok(!ENER[rl].c[k] || ENER[rl].c[k] <= ENER[rl].e[0], `${rl}${k}: no le alcanza la energía del nivel 1`);
});
test('cada habilidad tiene su efecto en la partida', () => {
  for (const rl of ROLE_IDS) for (const k of TECLAS) assert.equal(typeof EFECTOS[rl][k], 'function', rl + k);
});
test('hay 40 iconos y ninguno se repite', () => {
  const iconos = ICONOS_HABILIDAD();
  assert.deepEqual(Object.keys(iconos).sort(), HABILIDADES.map((h) => h.id).sort());
  distintos(Object.values(iconos));
  for (const [id, svg] of Object.entries(iconos)) assert.match(svg, /^<svg[^>]*viewBox/, id);
});
test('la barra, el selector y la Enciclopedia cuentan lo mismo', () => {
  const { heroes } = crearEnciclopediaVM({ leer: () => normProf({}), leerCombinaciones: () => [] }).estado();
  assert.equal(heroes.length, 10);
  for (const rl of ROLE_IDS) {
    const { habilidades } = crearHeroeVM({ leer: () => ({ role: rl, name: 'A' }), guardar() {} }).estado();
    assert.deepEqual(
      habilidades.map((h) => [h.titulo, h.texto]),
      TECLAS.map((k) => [KITS[rl][k].n, KITS[rl][k].d]),
    );
    assert.deepEqual(heroes.find((x) => x.id === rl).habilidades, habilidades);
    for (const k of TECLAS) {
      const s = descripcionHabilidad({ heroe: rl, k });
      assert.deepEqual([s.titulo, s.texto], [KITS[rl][k].n, KITS[rl][k].d]);
    }
  }
});
test('con cinco pilotos, el anfitrión manda solo quién, cuál y su vector', () => {
  const roles = ['luchador', 'tanque', 'soporte', 'tirador', 'mago'],
    { h } = partida(...roles.map((rl) => jugador(rl)));
  h.pl.forEach((P, i) => {
    Object.assign(P, { x: 1000 + i * 50, y: 2000, lvl: 10, rk: [1, 1, 1, 1] });
    preparar(P, 'q', P.x + 200, P.y);
  });
  const lances = H.sev.filter((e) => e[1][0] === 'z');
  assert.equal(lances.length, 5);
  lances.forEach((e, i) => {
    assert.deepEqual(leerLance(e[1]), { i, k: 'q', suceso: false });
    assert.deepEqual(e.slice(2), [1000 + i * 50, 2000, 1200 + i * 50, 2000]);
    assert.ok(JSON.stringify(e).length < 40);
  });
});
test('un perfil guardado antes del cambio carga igual: las habilidades no se guardan', () => {
  for (const rl of ROLE_IDS) {
    const prof = normProf({ role: rl, name: 'A', gemas: {} });
    assert.equal(prof.role, rl);
    assert.doesNotMatch(JSON.stringify(prof), /Tajo|Bastión|"prep"/);
  }
});
