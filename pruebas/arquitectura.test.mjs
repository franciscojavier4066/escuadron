import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const REVISOR = fileURLToPath(new URL('../scripts/revisar-arquitectura.js', import.meta.url));
// Corre la revisión de `npm run check` sobre un proyecto de mentira con esos archivos.
function revisar(archivos) {
  const raiz = mkdtempSync(join(tmpdir(), 'capas-'));
  try {
    for (const [ruta, codigo] of Object.entries(archivos)) {
      mkdirSync(dirname(join(raiz, ruta)), { recursive: true });
      writeFileSync(join(raiz, ruta), codigo);
    }
    const { status, stdout, stderr } = spawnSync(process.execPath, [REVISOR, raiz], { encoding: 'utf8' });
    return { status, stdout, errores: stderr.trim().split('\n').filter(Boolean) };
  } finally {
    rmSync(raiz, { recursive: true, force: true });
  }
}
const BIEN = {
  'dominio/a.js': 'export const a = 1;',
  'datos/b.js': "import { a } from '../dominio/a.js';\nexport const b = a;",
  'presentacion/menu/x/viewmodel.js': "import { a } from '../../../dominio/a.js';\nexport const vm = () => a;",
};

test('check: un proyecto que respeta las capas pasa', () => {
  const r = revisar(BIEN);
  assert.deepEqual([r.status, r.errores], [0, []]);
  assert.match(r.stdout, /OK: 3 módulos/);
});

for (const [caso, archivo, codigo, mensaje] of [
  [
    'el dominio importa datos',
    'dominio/c.js',
    "import { b } from '../datos/b.js';\nexport const c = b;",
    /dominio no puede importar datos\/b\.js/,
  ],
  [
    'el dominio usa el navegador',
    'dominio/c.js',
    "export const c = 1;\nlocalStorage.setItem('a', c);",
    /^dominio\/c\.js:2: el dominio no puede usar localStorage$/,
  ],
  [
    'un ViewModel toca el DOM',
    'presentacion/menu/y/viewmodel.js',
    'export const v = () => document.body;',
    /viewmodel\.js:1: un ViewModel no puede usar document/,
  ],
  ['se importa un archivo que no existe', 'datos/c.js', "import './nada.js';", /importa \.\/nada\.js, que no existe/],
  [
    'un archivo tiene un error de sintaxis',
    'dominio/c.js',
    'export const a = 1;\nexport const = 2;',
    /^dominio\/c\.js:2: no se puede leer/,
  ],
])
  test(`check: falla con un solo mensaje claro si ${caso}`, () => {
    const r = revisar({ ...BIEN, [archivo]: codigo });
    assert.equal(r.status, 1);
    assert.equal(r.errores.length, 1, r.errores.join('\n'));
    assert.match(r.errores[0], mensaje);
  });
