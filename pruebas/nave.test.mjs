import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { crearSubirVM } from '../client/js/presentacion/hud/subir/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const abismo = WORLDS.findIndex((w) => w.id === 'abismo');
// Vence al jefe final con todos los héroes parados justo donde aterriza la nave.
function vencer(wm, tipo, ...roles) {
  semilla(3);
  const j = partida(...roles.map((rl) => jugador(rl, { wm }))),
    { h, presencia } = j;
  Object.assign(h, { t: 20, mons: [], pk: [], gz: 6, meteo: null });
  spawnMon(tipo);
  const m = h.mons.at(-1);
  Object.assign(m, { fin: 1, x: 1200, y: 600 });
  killMon(m, h.pl[0]);
  presencia.forEach((s) => Object.assign(s, { x: h.ex.x, y: h.ex.y + 130 }));
  return j;
}
const pasar = (h, seg) => {
  for (let t = 0; t < seg && h.st === 'play'; t += 0.05) {
    for (const P of h.pl) P.hp = 1e6;
    hostTick(0.05);
  }
};
const confirma = (s, seq = 1) => (s.act = [[seq, 's', 0, 0]]);

test('Torre: la nave tarda 5 s y nadie sube sin confirmarlo', () => {
  const { h, P, presencia } = vencer([abismo, 0], 'A', 'mago');
  assert.ok(h.sm);
  pasar(h, 4.8);
  confirma(presencia[0]);
  pasar(h, 0.1);
  assert.ok(!P.bd, 'antes de los 5 s no se puede subir');
  pasar(h, 400);
  assert.ok(!P.bd && h.st === 'play', 'solo: la nave espera sin límite');
  confirma(presencia[0], 2);
  pasar(h, 0.2);
  assert.ok(P.bd);
  pasar(h, 3);
  assert.deepEqual([h.st, h.win], ['over', 1]);
});

test('Torre: lejos de la nave no se puede confirmar', () => {
  const { h, P, presencia } = vencer([abismo, 0], 'A', 'mago');
  presencia[0].x -= 400;
  pasar(h, 6);
  confirma(presencia[0]);
  pasar(h, 0.5);
  assert.ok(!P.bd);
});

test('Torre con amigos: cada quien confirma y la nave se va a los 3 minutos', () => {
  const { h, presencia } = vencer([abismo, 0], 'A', 'mago', 'tanque');
  pasar(h, 6);
  confirma(presencia[1]);
  pasar(h, 1);
  assert.deepEqual([!!h.pl[0].bd, !!h.pl[1].bd, h.st], [false, true, 'play']);
  pasar(h, 170);
  assert.equal(h.st, 'play');
  pasar(h, 12);
  assert.equal(h.st, 'over');
});

test('fuera de la Torre se sube como siempre, a los 2 s y sin preguntar', () => {
  const { h, P } = vencer([0, 0], 'S', 'mago');
  assert.equal(h.sm ?? null, null);
  pasar(h, 1.8);
  assert.ok(!P.bd);
  pasar(h, 0.4);
  assert.ok(P.bd);
});

test('la pregunta sale en el círculo y no se repite hasta volver a entrar', () => {
  const { h } = vencer([abismo, 0], 'A', 'mago'),
    enviados = [],
    heroe = { x: h.ex.x, y: h.ex.y + 130 };
  let mas = {};
  const vm = crearSubirVM({
    leer: () => ({ nave: snap().ex, herrero: snap().sm, heroe, ...mas }),
    enviar: () => enviados.push('s'),
  });
  assert.equal(vm.estado(), false, 'la nave aún no llega');
  assert.equal(vm.subir(), false);
  pasar(h, 5.2);
  assert.equal(vm.estado(), true);
  mas = { ocupado: true };
  assert.equal(vm.estado(), false);
  mas = {};
  vm.estado();
  assert.ok(vm.quedarse());
  assert.equal(vm.estado(), false);
  heroe.x += 300;
  vm.estado();
  heroe.x -= 300;
  assert.equal(vm.estado(), true);
  assert.ok(vm.subir());
  assert.deepEqual([vm.estado(), enviados.length], [false, 1]);
  mas = { herrero: null };
  assert.equal(vm.estado(), false, 'sin herrero no se pregunta');
});
