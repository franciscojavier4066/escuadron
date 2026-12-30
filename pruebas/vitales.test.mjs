import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MAXLV } from '../client/js/dominio/comun/constantes.js';
import { medidasVitales } from '../client/js/presentacion/dibujo/vitales-medidas.js';
import { paraDedo } from '../client/js/presentacion/recorrido/paradas-tactil.js';
import { PARTIDA } from '../client/js/presentacion/recorrido/paradas.js';

const jugador = ({ vida = 300, nivel = 3, xp = 40, escudo = 0, energia = 45, energiaMax = 180 } = {}) => {
  const st = [vida, 600, nivel, xp, escudo];
  st[21] = energia;
  st[22] = energiaMax;
  return st;
};

test('las barras del héroe se llenan según su vida, energía y experiencia', () => {
  assert.deepEqual(medidasVitales(jugador()), { nivel: 3, xp: 0.4, vida: 0.5, escudo: 0, energia: 0.25 });
});

test('ninguna barra del héroe se sale, y el nivel máximo deja el aro lleno', () => {
  const m = medidasVitales(jugador({ vida: -5, escudo: 900, energia: 999, nivel: MAXLV, xp: 0 }));
  assert.deepEqual([m.vida, m.escudo, m.energia, m.xp], [0, 1, 1, 1]);
});

test('un héroe sin energía no lleva barra de energía', () => {
  assert.equal(medidasVitales(jugador({ energia: 0, energiaMax: 0 })).energia, null);
});

test('en celular el recuadro de vida no se ve y la guía señala al héroe', () => {
  const css = readFileSync(new URL('../client/estilos/tactil.css', import.meta.url), 'utf8');
  assert.match(css, /body\.tactil \.bars \{\s*display: none/);
  assert.equal(paraDedo(PARTIDA).find((p) => p.id === 'barras').donde, 'heroe');
  assert.deepEqual(PARTIDA.find((p) => p.id === 'barras').donde, ['#bottom .bars']);
});
