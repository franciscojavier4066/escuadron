import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WW } from '../client/js/dominio/comun/constantes.js';
import { WH } from '../client/js/dominio/mundos/mapa.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { enLaPuerta, puntoDeBajada } from '../client/js/dominio/partida/abordar.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { crearBajarVM, textoDelPortal } from '../client/js/presentacion/hud/bajar/viewmodel.js';
import { crearSubirVM } from '../client/js/presentacion/hud/subir/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const abismo = WORLDS.findIndex((w) => w.id === 'abismo');
// Vence al jefe final con todos los héroes parados justo donde aterriza la nave.
function vencer(wm, tipo, ...roles) {
  semilla(3);
  const j = partida(...roles.map((rl) => jugador(rl, { wm, df: tipo === 'J' ? 1 : 0 }))),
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
// Como lo hace la pantalla: se pone fuera del círculo y avisa.
const sale = (h, s, seq) => {
  Object.assign(s, puntoDeBajada(h.ex, h.pt, h.mid), { act: [[seq, 'n', 0, 0]] });
  pasar(h, 0.1);
};
const coloso = [WORLDS.findIndex((w) => w.maps?.some((m) => m.boss)), 0];
coloso[1] = WORLDS[coloso[0]].maps.findIndex((m) => m.boss);
// El Coloso vencido en Difícil: además de la nave se abre el portal.
const vencerColoso = (...roles) => vencer(coloso, 'J', ...roles);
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
  pasar(h, 8);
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

test('con todos a bordo la nave espera 5 s y se puede salir sin volver a subir', () => {
  const { h, P, presencia } = vencer([0, 0], 'S', 'mago');
  pasar(h, 2.2);
  assert.ok(P.bd);
  pasar(h, 4);
  assert.ok(!h.ex.go, 'todavía espera');
  sale(h, presencia[0], 1);
  pasar(h, 3);
  assert.deepEqual([P.bd, h.ex.go, h.st], [0, 0, 'play']);
  Object.assign(presencia[0], { x: h.ex.x, y: h.ex.y + 130 });
  pasar(h, 0.1);
  assert.ok(P.bd, 'vuelve a subir al entrar al círculo');
  pasar(h, 7.2);
  assert.deepEqual([h.st, h.win], ['over', 1]);
});

test('salir en el último momento da tiempo de llegar, solo la primera vez', () => {
  const { h, presencia } = vencer([0, 0], 'S', 'mago', 'tanque');
  Object.assign(presencia[1], { x: h.ex.x - 500 });
  pasar(h, 23);
  sale(h, presencia[0], 1);
  assert.ok(snap().ex[4] > 19);
  Object.assign(presencia[0], { x: h.ex.x, y: h.ex.y + 130 });
  pasar(h, 15);
  const antes = snap().ex[4];
  sale(h, presencia[0], 2);
  assert.ok(snap().ex[4] < antes);
});

test('ya despegando no se puede salir', () => {
  const { h, P, presencia } = vencer([0, 0], 'S', 'mago');
  pasar(h, 7.5);
  assert.ok(h.ex.go);
  sale(h, presencia[0], 1);
  assert.ok(P.bd);
});

test('portal: quien subió a la nave puede salir y entrar todos a la Catacumba', () => {
  const { h, presencia } = vencerColoso('mago', 'tanque');
  const portal = { ...h.pt };
  Object.assign(presencia[1], portal);
  pasar(h, 3);
  assert.deepEqual([!!h.pl[0].bd, !!h.pl[1].bd, h.cat | 0], [true, false, 0], 'uno a bordo no deja entrar al otro');
  sale(h, presencia[0], 1);
  assert.ok(!h.pl[0].bd && !h.cat);
  Object.assign(presencia[0], portal);
  pasar(h, 0.1);
  assert.equal(h.cat, 1);
});

test('el aviso de la nave: cuenta, portal y un solo envío', () => {
  let s = { nave: [0, 0, 5, -1, 4.2], portal: null, aBordo: 4096, jugando: true };
  const enviados = [],
    vm = crearBajarVM({ leer: () => s, enviar: () => enviados.push('n') });
  assert.match(vm.estado().titulo, /despega en 5 s/);
  s = { ...s, portal: [1, 1], nave: [0, 0, 5, -1, -1] };
  assert.match(vm.estado().titulo, /espera/);
  assert.match(vm.estado().texto, /portal/);
  assert.ok(vm.bajar());
  assert.deepEqual([vm.estado(), vm.bajar(), enviados.length], [null, false, 1]);
  s = { ...s, aBordo: 0 };
  assert.equal(vm.estado(), null);
  s = { ...s, aBordo: 4096 };
  assert.ok(vm.estado(), 'si vuelve a subir, sale de nuevo');
  s = { ...s, nave: [0, 0, 8, 0.1, 0] };
  assert.equal(vm.estado(), null, 'despegando ya no');
  s = { ...s, nave: [0, 0, 5, -1] };
  assert.equal(vm.estado(), null, 'anfitrión de una versión anterior');
  assert.equal(textoDelPortal([]), 'Entren todos aquí');
  assert.match(textoDelPortal(['Ana']), /^Ana debe salir/);
});

test('en cualquier mapa con nave, quien sale queda fuera del círculo aunque haya rocas', () => {
  WORLDS.forEach((w, i) =>
    w.maps?.forEach((m, j) => {
      const { h } = partida(jugador('mago', { wm: [i, j] }));
      for (let y = 250; y <= WH - 500; y += 40)
        for (const portal of [null, { x: WW / 2 + 460, y: y + 160 }]) {
          const nave = { x: WW / 2, y },
            p = puntoDeBajada(nave, portal, h.mid);
          assert.ok(!enLaPuerta(nave, p) && p.y < WH && p.x > 0 && p.x < WW, `${m.n} ${y}`);
        }
    }),
  );
});
