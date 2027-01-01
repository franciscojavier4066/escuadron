import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { juntoAlHerrero } from '../client/js/dominio/partida/torre.js';
import { medidasMinimapa } from '../client/js/presentacion/dibujo/minimapa-medidas.js';
import { crearControlesVM } from '../client/js/presentacion/menu/controles/viewmodel.js';
import { paraDedo } from '../client/js/presentacion/recorrido/paradas-tactil.js';
import { MENU, PARTIDA } from '../client/js/presentacion/recorrido/paradas.js';
import { RADIO, leerPalanca } from '../client/js/presentacion/tactil/palanca-medidas.js';
import { AYUDA_TACTIL, CONTROLES_TACTIL, TEXTOS_TACTIL } from '../client/js/presentacion/tutorial/textos-tactil.js';
import { AYUDA, TEXTOS } from '../client/js/presentacion/tutorial/textos.js';

const SOLO_PC = /clic|cursor|ratón|Mayús|Espacio|Esc\b|flechas|pulsa|\[(T|I|C|H|A|1|2|3)\]/i;
const casos = [true, false].map((auto) => ({
  auto,
  puntos: 2,
  mejorables: '[Q]',
  aprendida: { tecla: 'Q', nombre: 'Tajo' },
  definitiva: 'Furia',
  pociones: 0,
}));

test('la palanca da la dirección, no pasa del borde e ignora el temblor del dedo', () => {
  assert.equal(leerPalanca(100, 100, 104, 103).rumbo, null);
  assert.deepEqual(leerPalanca(100, 100, 100, 20), { rumbo: { x: 0, y: -1 }, px: 0, py: -RADIO });
  const { rumbo, px, py } = leerPalanca(100, 100, 120, 120);
  assert.ok(Math.abs(Math.hypot(rumbo.x, rumbo.y) - 1) < 1e-9);
  assert.deepEqual([px, py], [20, 20]);
});

test('cada paso del tutorial y cada ayuda tienen su texto para el dedo, sin teclas ni clics', () => {
  assert.deepEqual(Object.keys(TEXTOS_TACTIL), Object.keys(TEXTOS));
  assert.deepEqual(Object.keys(AYUDA_TACTIL), Object.keys(AYUDA));
  for (const c of casos) {
    for (const f of [...Object.values(TEXTOS_TACTIL), ...Object.values(AYUDA_TACTIL)])
      assert.doesNotMatch(JSON.stringify(f(c)), SOLO_PC);
    assert.doesNotMatch(CONTROLES_TACTIL(c).join(), SOLO_PC);
  }
});

test('la guía de la partida no explica lo que no se ve en el celular ni menciona teclas', () => {
  const paradas = paraDedo(PARTIDA);
  assert.ok(!paradas.some((p) => p.id === 'numeros'));
  for (const p of paradas) assert.doesNotMatch(p.texto, SOLO_PC, p.id);
  assert.deepEqual(
    paraDedo(MENU).map((p) => p.id),
    MENU.map((p) => p.id),
  );
});

test('con el dedo, apagar el automático se recuerda aunque nunca haya elegido controles', () => {
  const perfil = normProf({}),
    vm = crearControlesVM({ leer: () => perfil, guardar() {}, tactil: () => true });
  assert.equal(vm.estado().tactil, true);
  assert.equal(vm.estado().automatico.prendido, true);
  vm.alternarAuto();
  assert.deepEqual([perfil.auto, perfil.ctl], [0, 'teclado']);
  assert.equal(normProf(perfil).auto, 0);
});

test('el minimapa del celular es más chico y sigue pegado a la derecha', () => {
  const pc = medidasMinimapa(1100, 500),
    celular = medidasMinimapa(1100, 500, true);
  assert.ok(celular.h < pc.h);
  assert.equal(celular.x + celular.w, 1100 - 12);
});

test('el botón del herrero sale solo si ya llegó y estás cerca', () => {
  assert.equal(juntoAlHerrero(null, { x: 0, y: 0 }), false);
  assert.equal(juntoAlHerrero([100, 100], { x: 150, y: 100 }), true);
  assert.equal(juntoAlHerrero([100, 100], { x: 500, y: 100 }), false);
});

test('los botones de arriba reciben toques en el celular, no solo clics en la computadora', () => {
  const css = readFileSync(new URL('../client/estilos/acomodo.css', import.meta.url), 'utf8');
  assert.match(css, /(^|\n)#potbar \.pot \{\s*pointer-events: auto;/);
});
