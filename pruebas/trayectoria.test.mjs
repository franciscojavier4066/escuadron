import assert from 'node:assert/strict';
import test from 'node:test';
import { anotarPosicion, crearTrayectoria, posicionEn } from '../client/js/dominio/sala/trayectoria.js';
import { semilla } from './ayudas.mjs';

const RAPIDEZ = 200; // por segundo
// Un compañero camina derecho y avisa cada 50 ms; cada aviso tarda 60 ms más algo al azar y su reloj va adelantado.
// Devuelve lo que avanza en cada cuadro, ya pasado el arranque, y lo atrasado que se ve.
function caminata(azar, mover) {
  semilla(3);
  const red = [];
  let antes = 0;
  for (let t = 0; t < 8000; t += 50) {
    antes = Math.max(antes, t + 60 + Math.random() * azar); // llegan en orden, como en un WebSocket
    red.push({ llega: antes, envio: t + 90000, x: (t / 1000) * RAPIDEZ, y: 0, a: 0 });
  }
  const pasos = [];
  let previo = null,
    atraso = 0;
  for (let ahora = 200; ahora < 7800; ahora += 1000 / 60) {
    let nuevo = null;
    while (red.length && red[0].llega <= ahora) nuevo = red.shift();
    const x = mover(nuevo && { ...nuevo, llega: ahora }, ahora);
    if (ahora > 3000) {
      pasos.push(x - previo);
      atraso = Math.max(atraso, ahora - (x / RAPIDEZ) * 1000);
    }
    previo = x;
  }
  const ideal = RAPIDEZ / 60;
  return { tiron: Math.max(...pasos.map((p) => Math.abs(p - ideal))) / ideal, atraso };
}
const conRuta = () => {
  const T = crearTrayectoria();
  return (n, ahora) => {
    if (n) anotarPosicion(T, n);
    return posicionEn(T, ahora).x;
  };
};
// Como se hacía antes: acercarse siempre a la última posición.
const comoAntes = () => {
  let x = 0,
    meta = 0;
  return (n) => {
    if (n) meta = n.x;
    return (x += (meta - x) * (1 - Math.exp(-14 / 60)));
  };
};

test('un compañero camina parejo aunque los avisos lleguen a destiempo', (t) => {
  for (const azar of [0, 40, 80]) {
    const antes = caminata(azar, comoAntes()),
      ahora = caminata(azar, conRuta());
    t.diagnostic(
      `azar ${azar} ms: tirón ${antes.tiron.toFixed(2)} -> ${ahora.tiron.toFixed(2)}, atraso ${antes.atraso | 0} -> ${ahora.atraso | 0} ms`,
    );
    assert.ok(ahora.tiron < 0.5, `tirón ${ahora.tiron}`);
    assert.ok(ahora.tiron < antes.tiron / 2);
  }
});

const ruta = (...puntos) => {
  const T = crearTrayectoria();
  for (const [t, x] of puntos) {
    anotarPosicion(T, { llega: t, envio: t, x, y: 0, a: 0 });
    posicionEn(T, t);
  }
  return T;
};

test('al detenerse llega justo a donde está, sin pasarse', () => {
  const T = ruta([1000, 0], [1050, 10], [1100, 20]);
  assert.equal(posicionEn(T, 2000).x, 20);
});

test('si aparece lejos no cruza el mapa caminando', () => {
  const T = ruta([1000, 0], [1050, 10], [1100, 2000]);
  for (let t = 1101; t < 1400; t += 5) assert.ok([2000].includes(posicionEn(T, t).x) || posicionEn(T, t).x <= 10);
  assert.equal(posicionEn(T, 1400).x, 2000);
});

test('tras un rato callado, o al volver a entrar, retoma desde la posición nueva', () => {
  const T = ruta([1000, 0], [1050, 10], [9000, 30]);
  assert.equal(posicionEn(T, 9200).x, 30);
  anotarPosicion(T, { llega: 9300, envio: 5, x: 50, y: 0, a: 0 });
  assert.equal(posicionEn(T, 9500).x, 50);
});

test('gira por el lado corto', () => {
  const T = crearTrayectoria();
  anotarPosicion(T, { llega: 1000, envio: 1000, x: 0, y: 0, a: 3.1 });
  anotarPosicion(T, { llega: 1050, envio: 1050, x: 0, y: 0, a: -3.1 });
  T.visto = 1085;
  assert.ok(Math.abs(posicionEn(T, 1085).a) > 3);
});
