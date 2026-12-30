import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { PRECIO, PRECIO_MUNDO, PRECIO_SET, oroPorRepetido } from '../client/js/dominio/objetos/precios.js';
import { costoReparar } from '../client/js/dominio/perfil/efectividad.js';

test('precios: todo objeto tiene el de su nivel, el de su set o el de su mundo', () => {
  for (const it of ITEMS) assert.equal(it.p, it.set ? PRECIO_SET : it.mundo ? PRECIO_MUNDO : PRECIO[it.lv], it.id);
});

test('precios: a más nivel, más caro', () => {
  const lista = Object.entries(PRECIO)
    .sort(([a], [b]) => a - b)
    .map(([, p]) => p);
  assert.ok(lista.every((p, i) => !i || p > lista[i - 1]));
});

test('precios: un repetido nunca paga más que reparar la pieza entera', () => {
  const p = { dur: { corona: 0 } };
  assert.equal(costoReparar(p, 'corona'), 780);
  assert.equal(oroPorRepetido(ITEM.corona), 572);
});
