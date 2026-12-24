import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { KIND } from '../client/js/dominio/objetos/equipo.js';
import { segunCalidad } from '../client/js/dominio/objetos/segun-calidad.js';
import { addCold, dotTick, frenar } from '../client/js/dominio/partida/estados-alterados.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';
import { jugador, partida } from './ayudas.mjs';

const heroe = (lo = [], lq = [], lvl = 20) => {
    const { P } = partida(jugador('tanque', { lo, lq }));
    P.lvl = lvl;
    return P;
  },
  casi = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} no es ${b}`);

test('todas las capas dan tenacidad según su calidad, lo dicen, y nada más la da', () => {
  for (const it of ITEMS)
    for (const q of [0, 1, 2, 3]) {
      const x = segunCalidad(it, q);
      if (KIND[it.id] !== 'capa') {
        assert.equal(x.s.ten, undefined, it.id);
        continue;
      }
      const da = it.set ? 30 : [10, 15, 20, 25][q] + (it.id === 'mantoe' ? 8 : 0);
      assert.equal(Math.round(x.s.ten * 100), da, it.id);
      assert.ok(x.d.includes(`+${da} % de tenacidad`), it.id);
    }
});

test('la tenacidad acorta la lentitud y el congelado', () => {
  for (const [lo, lq, ten] of [
    [[], [], 0],
    [['capa'], [], 0.1],
    [['capav'], [[3, 7, 0]], 0.25],
    [['dcapa'], [], 0.3],
    [['hcapa'], [[0, 0, 9]], 0.489],
  ]) {
    const P = heroe(lo, lq);
    casi(pstats(P).ten, ten);
    frenar(P, 2);
    casi(P.bf.lag, 2 * (1 - ten));
    for (let i = 0; i < 3; i++) addCold(P);
    casi(P.bf.lag, 4 * (1 - ten));
    casi(P.frz, 1 - ten);
    assert.equal(P.ct, 4);
  }
});

test('la capa no da tenacidad hasta llegar a su nivel', () => {
  assert.equal(pstats(heroe(['capa'], [], ITEM.capa.lv - 1)).ten, 0);
  casi(pstats(heroe(['capa'], [], ITEM.capa.lv)).ten, 0.1);
});

test('la tenacidad no cambia el daño del hielo', () => {
  const pierde = (P) => {
    const antes = (P.hp = pstats(P).maxhp);
    P.sh = 0;
    addCold(P);
    dotTick(P, 0.5);
    return antes - P.hp;
  };
  assert.ok(pierde(heroe()) > 0);
  casi(pierde(heroe(['capa'])), pierde(heroe()));
});

test('el set de Hielo completo sigue inmune a la lentitud', () => {
  const P = heroe();
  P.hset = 10;
  frenar(P, 2);
  assert.ok(!P.bf.lag);
});

test('equipo: el total muestra la tenacidad de la capa', () => {
  const p = normProf({ role: 'tanque', slots: 10, items: { capa: { q: 2, sd: 7 } }, lo: ['capa'] }),
    vm = crearEquipoVM({ leer: () => p, guardar() {} });
  assert.equal(vm.estado().totales.find((t) => t.n === 'Tenacidad')?.valor, '+20 %');
});
