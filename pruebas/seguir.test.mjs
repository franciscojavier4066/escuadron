import assert from 'node:assert/strict';
import { test } from 'node:test';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { cambiarSeguido, estaCaido, masCercanoEnPie, seguibles } from '../client/js/dominio/partida/seguir.js';
import { vistaEspectador } from '../client/js/presentacion/hud/espectador/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

// Cuatro pilotos; el primero y los que se digan están caídos.
function mision(...caidos) {
  semilla(5);
  const { h } = partida(jugador('mago'), jugador('tanque'), jugador('soporte'), jugador('luchador'));
  for (const i of [0, ...caidos]) h.pl[i].dead = 1;
  return { h, G: snap() };
}

test('solo se sigue a quien está en pie y en la partida', () => {
  const { h } = mision(2);
  h.pl[3].left = 1;
  const { pl } = snap();
  assert.deepEqual(seguibles(pl, 0), [1]);
  assert.equal(estaCaido(pl[0]), true);
  assert.equal(estaCaido(pl[1]), false);
  assert.equal(estaCaido(pl[3]), false);
});

test('al caer se ve al más cercano en pie, y al propio círculo si no queda nadie', () => {
  const lejos = (i) => [0, 900, 50, 300][i];
  assert.equal(masCercanoEnPie(mision().G.pl, 0, lejos), 2);
  assert.equal(masCercanoEnPie(mision(2).G.pl, 0, lejos), 3);
  assert.equal(masCercanoEnPie(mision(1, 2, 3).G.pl, 0, lejos), 0);
});

test('al cambiar da la vuelta, salta a los caídos y pasa por el propio círculo', () => {
  const { pl } = mision(2).G;
  assert.equal(cambiarSeguido(pl, 0, 1, 1), 3);
  assert.equal(cambiarSeguido(pl, 0, 3, 1), 0);
  assert.equal(cambiarSeguido(pl, 0, 0, -1), 3);
});

test('el panel dice a quién ves y cuánto falta para revivir', () => {
  const { h } = mision();
  h.pl[0].rev = 2.5;
  h.pl[1].hp /= 2;
  const G = snap(),
    v = vistaEspectador({ G, idx: 0, sigue: 1 });
  assert.equal(v.titulo, String(G.nm[1]).slice(0, 16));
  assert.match(v.detalle, /· Nv 1$/);
  assert.ok(v.vida >= 49 && v.vida <= 51);
  assert.match(v.nota, /50 %/);
  const propio = vistaEspectador({ G, idx: 0, sigue: 0 });
  assert.equal(propio.titulo, 'Tu círculo');
  assert.equal(propio.vida, null);
  assert.doesNotMatch(vistaEspectador({ G, idx: 0, sigue: 1, pvp: true }).nota, /reviven/);
});
