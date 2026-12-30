import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { LOSA, losasPara, sueloVisible } from '../client/js/presentacion/dibujo/suelo-medidas.js';

const DIBUJO = fileURLToPath(new URL('../client/js/presentacion/dibujo/', import.meta.url));

test('suelo: cubre la pantalla desde cualquier punto, también si tiembla, y las losas no se mueven de lugar', () => {
  const [ancho, alto, W, H2, temblor] = [2400, 9000, 1112, 500, 6];
  const columnas = losasPara(W),
    filas = losasPara(H2);
  for (let camX = -700; camX <= ancho - W + 700; camX += 37.3)
    for (let camY = -150; camY <= alto - H2 + 220; camY += 91.7) {
      const { x, y } = sueloVisible(camX, camY, columnas, filas, ancho, alto);
      for (const [t, cam, vista, mapa] of [
        [x, camX, W, ancho],
        [y, camY, H2, alto],
      ]) {
        assert.ok(t.desde <= Math.max(0, cam - temblor));
        assert.ok(t.desde + t.largo >= Math.min(mapa, cam + vista + temblor));
        assert.ok(t.desde >= 0 && t.desde + t.largo <= mapa);
        assert.ok((t.desde - t.recorte) % LOSA === 0);
      }
    }
});

test('suelo: en una pantalla más ancha que el mapa no se sale', () => {
  const { x } = sueloVisible(-600, 0, losasPara(3600), losasPara(900), 2400, 9000);
  assert.deepEqual([x.desde, x.largo], [0, 2400]);
});

test('el dibujo de la partida no usa createPattern, que en algunos celulares la deja a 6 cuadros por segundo', () => {
  const usan = readdirSync(DIBUJO).filter((a) => /\.createPattern\(/.test(readFileSync(DIBUJO + a, 'utf8')));
  assert.deepEqual(usan, []);
});
