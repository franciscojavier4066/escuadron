import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const JS = fileURLToPath(new URL('../client/js/', import.meta.url));
let n = 0;
// Cada importación con otra dirección vuelve a leer qué ofrece el aparato.
const cargar = () => import(`../client/js/datos/almacen.js?${++n}`);

test('almacén: en la app usa la base de datos de Android', async () => {
  const datos = new Map();
  globalThis.EscuadronAndroid = { leer: (c) => datos.get(c), guardar: (c, t) => datos.set(c, t) };
  const { LUGAR, guardar, leer } = await cargar();
  delete globalThis.EscuadronAndroid;
  assert.equal(leer('x'), null);
  guardar('x', '1');
  assert.equal(leer('x'), '1');
  assert.equal(LUGAR, 'este dispositivo');
});

test('almacén: sin permiso para guardar, el juego sigue', async () => {
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('bloqueado');
    },
  });
  try {
    const { LUGAR, guardar, leer } = await cargar();
    guardar('x', '1');
    assert.equal(leer('x'), null);
    assert.equal(LUGAR, 'este navegador');
  } finally {
    if (antes) Object.defineProperty(globalThis, 'localStorage', antes);
    else delete globalThis.localStorage;
  }
});

test('almacén: nadie más usa localStorage', () => {
  const directos = readdirSync(JS, { recursive: true })
    .filter((a) => a.endsWith('.js') && !a.endsWith('almacen.js'))
    .filter((a) => readFileSync(JS + a, 'utf8').includes('localStorage'));
  assert.deepEqual(directos, []);
});
