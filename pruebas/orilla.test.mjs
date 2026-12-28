import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFECTOS, FLECHA, librarPaneles, limiteAbajo } from '../client/js/presentacion/dibujo/librar-paneles.js';

const panel = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
const ayuda = panel(10, 100, 320, 300),
  botones = panel(1120, 210, 68, 380);

test('la flecha sale del lado del panel que la tapa, a la misma altura', () => {
  assert.deepEqual(librarPaneles({ x: 50, y: 250 }, [ayuda, botones], 1200, 570), {
    x: 330 + FLECHA.ancho + FLECHA.aire,
    y: 250,
  });
  assert.deepEqual(librarPaneles({ x: 1150, y: 300 }, [ayuda, botones], 1200, 570), {
    x: 1120 - FLECHA.ancho - FLECHA.aire,
    y: 300,
  });
});

test('si nada la tapa, o el panel está cerrado, no se mueve', () => {
  assert.deepEqual(librarPaneles({ x: 50, y: 500 }, [ayuda, botones], 1200, 570), { x: 50, y: 500 });
  assert.deepEqual(librarPaneles({ x: 50, y: 20 }, [panel(0, 0, 0, 0)], 1200, 570), { x: 50, y: 20 });
});

test('en un celular el panel ocupa casi todo el ancho: va debajo, o encima si no cabe, sin llegar a la barra', () => {
  const ancho = panel(10, 100, 270, 200);
  assert.deepEqual(librarPaneles({ x: 50, y: 250 }, [ancho], 390, 570), { x: 50, y: 300 + FLECHA.alto + FLECHA.aire });
  assert.equal(librarPaneles({ x: 50, y: 250 }, [ancho], 390, 320).y, 320);
  assert.equal(librarPaneles({ x: 195, y: 483 }, [panel(10, 508, 270, 42)], 390, 483).y, 508 - FLECHA.alto - FLECHA.aire);
});

test('la flecha se queda encima de la barra de vida, aunque suba, y siempre tiene sitio', () => {
  assert.equal(limiteAbajo(panel(290, 573, 700, 88), 800, 70), 573 - EFECTOS - FLECHA.alto);
  assert.equal(limiteAbajo(panel(290, 607, 700, 88), 800, 70), 607 - EFECTOS - FLECHA.alto);
  assert.equal(limiteAbajo(panel(70, 150, 700, 88), 390, 70), 100);
});
