import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PASOS } from '../client/js/dominio/entrenamiento/pasos.js';
import { rkArr } from '../client/js/dominio/heroes/habilidades.js';
import { ROLES } from '../client/js/dominio/heroes/heroes.js';
import { mapOf } from '../client/js/dominio/mundos/mapa.js';
import { crearEntrenamiento } from '../client/js/dominio/partida/entrenamiento.js';
import { setH } from '../client/js/dominio/partida/estado.js';
import { conectarPuertos } from '../client/js/dominio/partida/puertos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { esNuevo, vistaPuntos, vistaTutorial } from '../client/js/presentacion/tutorial/viewmodel.js';
import { jugador, semilla } from './ayudas.mjs';

function practica(rl) {
  semilla(5);
  const s = jugador(rl),
    h = crearEntrenamiento({ peer: 'yo', s });
  setH(h);
  const P = h.pl[0];
  Object.assign(s, { mid: h.mid, x: P.x, y: P.y, j: 0 });
  conectarPuertos({ leerJugador: () => s, publicar() {} });
  let seq = 0;
  const hacer = (k, x = s.x, y = s.y - 50) => (s.act = [...s.act, [++seq, k, x, y]].slice(-8));
  const esperar = (seg) => {
    for (let t = 0; t < seg; t += 0.05) hostTick(0.05);
  };
  return { h, P, s, hacer, esperar, paso: () => PASOS[h.tt.i].id };
}
// Lo que haría un jugador en cada paso.
const JUGADA = {
  mover: ({ h, s }) => Object.assign(s, h.tt.lugar),
  atacar: golpear,
  aprender: ({ hacer }) => hacer('uq'),
  usar: ({ hacer }) => hacer('q'),
  nivel: golpear,
  mejorar: ({ hacer }) => hacer('uw'),
  destello: ({ s, esperar }) => {
    s.j = 1;
    esperar(0.1);
    s.j = 0;
  },
  pocion: ({ hacer, esperar }) => {
    hacer('k0');
    esperar(0.2);
    hacer('o0');
  },
  aprenderR: ({ hacer }) => hacer('ur'),
  definitiva: ({ hacer }) => hacer('r'),
};
function golpear({ h, s, hacer }) {
  const m = h.mons[0];
  if (!m) return;
  s.x = m.x;
  s.y = m.y + 40;
  hacer('b', m.x, m.y);
}

for (const rl of Object.keys(ROLES))
  test(`${rl} puede completar todos los pasos del tutorial`, () => {
    const j = practica(rl),
      vistos = [];
    for (let n = 0; n < 400 && j.paso() !== 'fin'; n++) {
      if (vistos.at(-1) !== j.paso()) vistos.push(j.paso());
      if (!j.h.tt.ok) JUGADA[j.paso()](j);
      j.esperar(0.6);
    }
    assert.deepEqual(
      [...vistos, j.paso()],
      PASOS.map((p) => p.id),
    );
    assert.equal(j.h.st, 'play');
  });

test('en el tutorial no se puede morir ni aparecen grupos, cofres u objetos', () => {
  const j = practica('mago');
  j.h.tt.i = PASOS.findIndex((p) => p.id === 'nivel');
  for (let i = 0; i < 1200; i++) {
    hostTick(0.05);
    assert.equal(j.P.dead, 0);
  }
  assert.equal(j.h.st, 'play');
  assert.ok(j.h.mons.length <= 3);
  assert.deepEqual([j.h.ch.length, j.P.found.length], [0, 0]);
});

test('los monstruos salen cerca y sin piedras en medio, sea cual sea el mapa', () => {
  const j = practica('luchador');
  j.h.tt.i = PASOS.findIndex((p) => p.id === 'atacar');
  semilla(9); // crear la práctica gasta azar según la hora: así los 300 casos son siempre los mismos
  for (let n = 0; n < 300; n++) {
    j.h.mid = j.s.mid = 'mapa' + n;
    j.h.mons = [];
    // Un punto cualquiera de la primera zona que no esté dentro de una piedra.
    do Object.assign(j.s, { x: 100 + Math.random() * 2200, y: 2700 + Math.random() * 1000 });
    while (mapOf(j.h.mid).some((o) => Math.hypot(o.x - j.s.x, o.y - j.s.y) < o.r + 16));
    hostTick(0.05);
    const [m] = j.h.mons,
      d = Math.hypot(m.x - j.s.x, m.y - j.s.y);
    assert.ok(d > 45 && d < 240, `mapa ${n}: a ${Math.round(d)}`);
    for (let k = 0; k <= 1; k += 0.05) {
      const x = j.s.x + (m.x - j.s.x) * k,
        y = j.s.y + (m.y - j.s.y) * k;
      assert.ok(
        !mapOf(j.h.mid).some((o) => Math.hypot(o.x - x, o.y - y) < o.r * 0.97 + 15),
        `mapa ${n}: hay una piedra en medio`,
      );
    }
  }
});

test('si gasta todos los puntos en Q W E, igual puede aprender la definitiva', () => {
  const j = practica('luchador');
  j.h.tt.i = PASOS.findIndex((p) => p.id === 'aprenderR');
  j.P.lvl = 6;
  j.P.rk = [3, 3, 0, 0];
  j.esperar(0.1);
  j.hacer('ur');
  j.esperar(0.1);
  assert.equal(rkArr(j.P)[3], 1);
});

test('una misión normal no lleva tutorial', async () => {
  const { partida } = await import('./ayudas.mjs');
  partida(jugador('mago'));
  hostTick(0.05);
  assert.equal(snap().tu, null);
});

test('cada paso tiene texto propio para ratón y teclado', () => {
  const base = { heroe: 'mago', nivel: 2, rangos: [1, 0, 0, 0], pociones: 0, tiendaAbierta: false };
  const ver = (i, teclado, cumplido = 0) => vistaTutorial({ ...base, tu: [i, 0, 1, null, null, cumplido], teclado });
  PASOS.forEach((p, i) => {
    for (const teclado of [true, false]) {
      const v = ver(i, teclado);
      assert.ok(v.titulo && v.texto && !/undefined/.test(JSON.stringify(v)), p.id);
      if (teclado) assert.ok(!/clic (derecho|izquierdo)|cursor/.test(v.texto), p.id);
      else assert.ok(!/flechas|Espacio/.test(v.texto), p.id);
    }
  });
  assert.equal(ver(0, true, 1).titulo, '¡Bien hecho!');
});

test('en misión se avisan los puntos sin usar solo cuando hace falta', () => {
  const ver = (nivel, rangos, segundos = 60) => vistaPuntos({ nivel, rangos, segundos });
  assert.equal(ver(1, [0, 0, 0, 0], 3), null);
  assert.match(ver(1, [0, 0, 0, 0]).texto, /\[Q\] \[W\] \[E\],/);
  assert.equal(ver(3, [1, 1, 0, 0]), null);
  assert.match(ver(6, [1, 1, 1, 0]).texto, /\[R\]/);
  assert.equal(ver(20, [5, 5, 5, 3]), null);
});

test('el tutorial se ofrece solo a quien nunca ha jugado', () => {
  assert.equal(esNuevo({ tot: { m: 0 } }), true);
  assert.equal(esNuevo({ tot: { m: 4 } }), false);
  assert.equal(esNuevo({ tut: 'no', tot: { m: 0 } }), false);
});
