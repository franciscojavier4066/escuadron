import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { KIND } from '../client/js/dominio/objetos/equipo.js';
import { upS } from '../client/js/dominio/objetos/mejora.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';
import { jugador, partida } from './ayudas.mjs';

const ESCUDOS = ['nucleo', 'egida', 'descudo', 'hescudo'],
  pesa = (it) => ['casco', 'armadura'].includes(KIND[it.id]) || ESCUDOS.includes(it.id),
  velocidad = (lo, lq = []) => {
    const { P } = partida(jugador('tanque', { lo, lq }));
    P.lvl = 20;
    return Math.round(pstats(P).ms * 100);
  };

test('cascos, armaduras y escudos quitan 1 % de velocidad y lo dicen', () => {
  for (const it of ITEMS.filter(pesa)) {
    assert.equal(it.s.ms, -0.01, it.id);
    assert.match(it.d, /−1 % de velocidad de movimiento/, it.id);
  }
});

test('todas las botas dan velocidad, cada una distinta, y su texto coincide', () => {
  const botas = ITEMS.filter((it) => KIND[it.id] === 'botas');
  for (const it of botas) {
    assert.ok(it.s.ms > 0, it.id);
    assert.ok(it.d.includes(`+${Math.round(it.s.ms * 100)} % de velocidad de movimiento`), it.id);
  }
  assert.equal(new Set(botas.map((it) => it.s.ms)).size, botas.length);
});

test('en la partida el peso se suma y las botas lo compensan', () => {
  assert.equal(velocidad(['dcasco', 'darmadura', 'descudo']), -3);
  assert.equal(velocidad(['dcasco', 'darmadura', 'descudo', 'botasg']), 0);
  assert.equal(velocidad(['dcasco', 'darmadura', 'descudo', 'dbotas']), 4);
});

test('el herrero aumenta la velocidad de las botas pero no el peso', () => {
  assert.equal(upS(ITEM.coraza.s, 9).ms, -0.01);
  assert.ok(upS(ITEM.coraza.s, 9).ar > ITEM.coraza.s.ar);
  assert.ok(upS(ITEM.botasv.s, 9).ms > ITEM.botasv.s.ms);
});

test('equipo: el total muestra la velocidad que se pierde y la oculta si queda en cero', () => {
  const total = (lo) => {
    const p = normProf({ role: 'tanque', slots: 10, items: Object.fromEntries(lo.map((id) => [id, 1])), lo });
    return crearEquipoVM({ leer: () => p, guardar() {} })
      .estado()
      .totales.find((t) => t.n === 'Vel. de movimiento')?.valor;
  };
  assert.equal(total(['corona', 'coraza', 'nucleo']), '−3 %');
  assert.equal(total(['corona', 'coraza', 'nucleo', 'botasg']), undefined);
  assert.equal(total(['coraza', 'botasv']), '+11 %');
});
