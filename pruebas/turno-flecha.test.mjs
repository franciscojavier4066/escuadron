import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TURNO, nuevoTurno, turnoDeFlecha } from '../client/js/presentacion/dibujo/turno-flecha.js';

const PASO = 0.1;
const base = {
  etapa: 0,
  zona: 2,
  yo: { x: 1000, y: 5000 },
  destino: { id: 'explorar', x: 1400, y: 4000 },
  enVista: false,
  ocupada: false,
};
// Juega `segundos` y devuelve los tramos en que hubo flecha: [desde, hasta, la última flecha]
function jugar(turno, segundos, datos = {}) {
  const tramos = [],
    t0 = turno.t ?? TURNO.entrada;
  let antes = null;
  for (let n = 1; n <= Math.round(segundos / PASO); n++) {
    const r = turnoDeFlecha(turno, { ...base, ...datos, t: t0 + n * PASO });
    if (r && !antes) tramos.push([n * PASO, 0, r]);
    if (r) Object.assign(tramos.at(-1), { 1: n * PASO, 2: r });
    antes = r;
  }
  return tramos;
}
const dura = ([desde, hasta]) => Math.round(hasta - desde);

test('la flecha hacia los enemigos se quita a los 10 s', () => {
  const tramos = jugar(nuevoTurno(), 50);
  assert.equal(tramos.length, 1);
  assert.equal(dura(tramos[0]), 10);
  assert.equal(tramos[0][2].aviso, false);
});

test('la del subjefe, el jefe y la nave se queda hasta verlos y 10 s después se quita', () => {
  for (const id of ['subjefe', 'jefe', 'nave']) {
    const turno = nuevoTurno(),
      destino = { id, x: 1000, y: 4000 };
    assert.equal(dura(jugar(turno, 40, { destino })[0]), 40, id);
    assert.equal(dura(jugar(turno, 30, { destino, enVista: true })[0]), 10, id);
    assert.deepEqual(jugar(turno, 20, { destino }), [], id);
  }
});

test('cada minuto en la misma zona sale 5 s una flecha hacia arriba', () => {
  const tramos = jugar(nuevoTurno(), 190).slice(1);
  assert.equal(tramos.length, 3);
  tramos.forEach((tramo, i) => {
    assert.ok(Math.abs(tramo[0] - 60 * (i + 1)) < 1, `sale en ${tramo[0]}`);
    assert.equal(dura(tramo), 5);
    assert.equal(tramo[2].aviso, true);
    assert.equal(tramo[2].x, base.yo.x, 'recto hacia arriba');
    assert.ok(tramo[2].y < base.yo.y);
  });
});

test('si lo que falta quedó atrás, el aviso apunta ahí y no hacia un paso cerrado', () => {
  const destino = { id: 'explorar', x: 300, y: 5600 };
  const aviso = jugar(nuevoTurno(), 70, { destino })[1][2];
  assert.deepEqual(aviso, { ...destino, aviso: true });
});

test('cambiar de zona vuelve a contar el minuto', () => {
  const turno = nuevoTurno();
  jugar(turno, 50);
  assert.deepEqual(jugar(turno, 50, { zona: 1 }), []);
  assert.equal(jugar(turno, 20, { zona: 1 }).length, 1);
});

test('una etapa nueva vuelve a indicar a los enemigos; volver a la misma no', () => {
  const turno = nuevoTurno();
  jugar(turno, 20);
  jugar(turno, 5, { destino: null });
  assert.deepEqual(jugar(turno, 10), []);
  assert.equal(dura(jugar(turno, 20, { etapa: 1 })[0]), 10);
});

test('mientras se revive a alguien no se ve ni se gasta, y no avisa con el jefe a la vista', () => {
  const turno = nuevoTurno();
  assert.deepEqual(jugar(turno, 30, { ocupada: true }), []);
  assert.equal(dura(jugar(turno, 20)[0]), 10);
  assert.deepEqual(jugar(turno, 90, { enVista: true }), []);
});
