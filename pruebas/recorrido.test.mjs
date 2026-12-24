import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MENU, PARTIDA } from '../client/js/presentacion/recorrido/paradas.js';
import { ubicar, unir, vistaParada } from '../client/js/presentacion/recorrido/viewmodel.js';

const pagina = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8');

test('los botones «?» del menú tienen su explicación', () => {
  const pedidas = [...pagina.matchAll(/data-que="(\w+)"/g)].map((m) => m[1]);
  assert.ok(pedidas.length >= 6);
  for (const id of pedidas)
    assert.ok(
      MENU.some((p) => p.id === id),
      id,
    );
});

test('cada parada del menú abre una sección que existe', () => {
  for (const p of MENU) assert.ok(pagina.includes(`data-pestana="${p.pestana}"`), p.id);
});

test('se puede avanzar, volver y salir en cada parada', () => {
  for (const paradas of [MENU, PARTIDA])
    paradas.forEach((_, i) => {
      const ids = vistaParada(paradas, i).acciones.map((a) => a.id);
      assert.equal(ids.includes('antes'), i > 0);
      assert.equal(ids.includes('sigue'), i < paradas.length - 1);
      assert.equal(ids.filter((x) => x === 'cerrar').length, 1);
    });
  const fin = vistaParada(MENU, MENU.length - 1, { siguiente: { id: 'partida', texto: 'Ver', principal: true } });
  assert.deepEqual(
    fin.acciones.map((a) => a.id),
    ['partida', 'antes', 'cerrar'],
  );
});

test('la tarjeta nunca se sale de la pantalla ni tapa lo iluminado si cabe afuera', () => {
  const tarjeta = { w: 380, h: 200 };
  for (const [ancho, alto] of [
    [1366, 768],
    [1100, 700],
    [800, 600],
  ])
    for (let x = 0; x < ancho; x += 90)
      for (let y = 0; y < alto; y += 70)
        for (const lado of [40, 250, 900]) {
          const z = unir([{ left: x, top: y, right: x + lado, bottom: y + lado / 2 }], ancho, alto),
            p = ubicar(z, tarjeta, ancho, alto);
          assert.ok(p.x >= 0 && p.y >= 0 && p.x + tarjeta.w <= ancho && p.y + tarjeta.h <= alto);
          const encima = p.x < z.x + z.w && p.x + tarjeta.w > z.x && p.y < z.y + z.h && p.y + tarjeta.h > z.y;
          const cabe = z.y > 230 || alto - z.y - z.h > 230;
          if (cabe) assert.ok(!encima, `${ancho}x${alto} ${x},${y},${lado}`);
        }
});
