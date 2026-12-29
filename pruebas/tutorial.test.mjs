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
import { SABE_TODO, aprender, leerSabe, vistaAyuda } from '../client/js/presentacion/tutorial/ayuda-viewmodel.js';
import { faltaTutorial, vistaTutorial } from '../client/js/presentacion/tutorial/viewmodel.js';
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

const ver = (mas) =>
  vistaAyuda({ sabe: leerSabe({}), abierta: false, teclado: false, nivel: 1, rangos: [0, 0, 0, 0], segundos: 60, ...mas });
const nada = { recorrido: 0, ataco: false, uso: false, subidas: 0 };

test('en una misión normal, quien no sabe jugar recibe la ayuda en orden y cada parte se va al hacerla', () => {
  assert.equal(ver({ segundos: 2 }), null);
  let sabe = leerSabe({});
  assert.equal(ver({ sabe }).foco, 'mover');
  sabe = aprender(sabe, { ...nada, recorrido: 200 });
  assert.equal(ver({ sabe }).foco, 'mejorar');
  assert.match(ver({ sabe }).texto, /\[Q\] \[W\] \[E\]/);
  sabe = aprender(sabe, { ...nada, subidas: 1 });
  assert.equal(ver({ sabe, rangos: [1, 0, 0, 0] }).foco, 'atacar');
  sabe = aprender(sabe, { ...nada, ataco: true });
  assert.equal(ver({ sabe, rangos: [1, 0, 0, 0] }).foco, 'usar');
  sabe = aprender(sabe, { ...nada, uso: true });
  assert.equal(ver({ sabe, rangos: [1, 0, 0, 0] }).chico, true);
  // Al subir de nivel se lo recordamos otra vez, hasta que lo haya hecho varias veces.
  assert.equal(ver({ sabe, nivel: 2, rangos: [1, 0, 0, 0] }).foco, 'mejorar');
});

test('aprender o subir una habilidad se hace con su tecla, sin [Mayús]', () => {
  assert.doesNotMatch(ver({ sabe: { ...SABE_TODO, subir: 0 } }).texto, /Mayús/);
  const v = ver({ sabe: { ...SABE_TODO, subir: 0 }, nivel: 4, rangos: [1, 1, 1, 0] });
  assert.match(v.texto, /Pulsa \[Q\] \[W\] \[E\]/);
  assert.doesNotMatch(JSON.stringify([v, ver({ abierta: true })]), /Mayús/);
  const ids = ['aprender', 'mejorar', 'aprenderR'].map((id) => PASOS.findIndex((p) => p.id === id));
  for (const i of ids) {
    const paso = vistaTutorial({ tu: [i, 0, 1, null, null, 0], heroe: 'mago', nivel: 6, rangos: [1, 0, 0, 0], pociones: 0 });
    assert.doesNotMatch(paso.texto, /Mayús/);
  }
});

test('a quien ya sabe solo se le avisa si olvida sus puntos', () => {
  const sabe = SABE_TODO;
  assert.equal(ver({ sabe, nivel: 3, rangos: [1, 1, 0, 0] }).chico, true);
  assert.equal(ver({ sabe, nivel: 1 }).foco, 'mejorar');
  assert.match(ver({ sabe, nivel: 6, rangos: [1, 1, 1, 0] }).texto, /\[R\]/);
  assert.equal(ver({ sabe, nivel: 20, rangos: [5, 5, 5, 3] }).chico, true);
});

test('la ayuda habla del control que usa cada quien', () => {
  for (const foco of ['mover', 'atacar'])
    for (const teclado of [true, false]) {
      const sabe = foco === 'mover' ? leerSabe({}) : { ...SABE_TODO, atacar: 0 };
      const v = ver({ sabe, teclado, rangos: [1, 0, 0, 0] });
      assert.equal(v.foco, foco);
      assert.equal(/clic/.test(v.texto), !teclado);
    }
  assert.match(ver({ abierta: true, teclado: true }).lista[0], /←/);
  assert.match(ver({ abierta: true }).lista[0], /clic derecho/);
});

test('con el ataque automático, la ayuda no pide mantener ningún botón', () => {
  const sabe = { ...SABE_TODO, atacar: 0 };
  for (const teclado of [true, false]) {
    assert.match(ver({ sabe, teclado, auto: true, rangos: [1, 0, 0, 0] }).texto, /pega solo/);
    assert.ok(ver({ abierta: true, teclado, auto: true }).lista.some((x) => /automático: prendido/.test(x)));
    assert.ok(ver({ abierta: true, teclado }).lista.some((x) => /Prende el ataque automático/.test(x)));
  }
});

test('el tutorial se ofrece una vez a todos, también a quien ya había jugado', () => {
  assert.equal(faltaTutorial({ tot: { m: 4 } }), true);
  assert.equal(faltaTutorial({ tut: 'no' }), false);
  assert.equal(faltaTutorial({ tut: 'hecho' }), false);
});
