import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const jugar = (wm, segundos) => {
  semilla(11);
  const juego = partida(jugador('luchador', { wm, df: 1 }), jugador('mago', { wm }));
  juego.presencia.forEach((s, i) => (s.act = Array.from({ length: 60 }, (_, k) => [k + 1, 'b', s.x + i, s.y - 90])));
  for (let t = 0; t < segundos; t += 0.05) {
    for (const s of juego.presencia) s.y = Math.max(300, s.y - 9);
    hostTick(0.05);
  }
  return juego;
};

for (const [w, mundo] of WORLDS.entries())
  if (mundo.maps)
    test(`se puede jugar en ${mundo.n} y el estado sale completo`, () => {
      for (let m = 0; m < mundo.maps.length; m++) {
        jugar([w, m], 40);
        const g = snap();
        assert.equal(g.pl.length, 2);
        assert.ok(!/NaN|Infinity/.test(JSON.stringify(g)));
        assert.deepEqual([g.wd, g.mp], [w, m]);
      }
    });

test('si todos caen, la misión termina en derrota y se publica una vez', () => {
  semilla(2);
  const { h, publicados } = partida(jugador('mago'));
  hostTick(0.05);
  Object.assign(h.pl[0], { dead: 1 });
  hostTick(0.05);
  hostTick(0.05);
  assert.equal(h.st, 'over');
  assert.equal(publicados.length, 1);
  assert.equal(publicados[0].win, 0);
});

test('quien deja de enviar datos 3 s sale de la partida', () => {
  semilla(2);
  const { h, presencia } = partida(jugador('mago'), jugador('luchador'));
  hostTick(0.05);
  presencia[1].mid = '';
  for (let t = 0; t < 3.2; t += 0.05) hostTick(0.05);
  assert.equal(h.pl[1].left, 1);
  assert.equal(h.pl[0].left, 0);
});
