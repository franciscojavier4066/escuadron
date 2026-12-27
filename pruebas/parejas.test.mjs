import assert from 'node:assert/strict';
import { test } from 'node:test';
import { icode, idec, rollAff } from '../client/js/dominio/objetos/calidad.js';
import { ITEM, ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { codificarDesgaste, leerDesgaste } from '../client/js/dominio/objetos/desgaste.js';
import { KIND, KINDN } from '../client/js/dominio/objetos/equipo.js';
import { OBJETOS_DE_PAREJA, PAREJAS, armaDePareja } from '../client/js/dominio/objetos/parejas/parejas.js';
import { SOCK } from '../client/js/dominio/objetos/piedras.js';
import { segmentoDe } from '../client/js/dominio/objetos/segmentos.js';
import { gastar, infoDesgaste } from '../client/js/dominio/partida/desgaste.js';
import { desgasteDe } from '../client/js/dominio/partida/leer-resumen.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { ICONOS_DE_PAREJA } from '../client/js/presentacion/graficos/parejas/iconos.js';
import { pxGrid } from '../client/js/presentacion/graficos/pixel.js';
import { crearTiendaVM } from '../client/js/presentacion/menu/tienda/viewmodel.js';
import { jugador, partida } from './ayudas.mjs';

const EN_VENTA = ITEMS.filter((it) => !it.nobuy),
  TIPOS = Object.keys(KINDN).filter((t) => t !== 'arma');

test('cada arma de la Tienda tiene su pareja en todos los demás tipos', () => {
  const armas = EN_VENTA.filter((it) => KIND[it.id] === 'arma');
  assert.deepEqual(new Set(armas.map((it) => it.id)), new Set(Object.keys(PAREJAS)));
  for (const { id } of armas)
    for (const tipo of TIPOS) {
      const pieza = PAREJAS[id][tipo];
      assert.equal(KIND[pieza], tipo, `${id}: ${tipo}`);
      assert.equal(armaDePareja(pieza), id);
    }
});

test('en la Tienda hay tantas piezas de cada tipo como armas, y ninguna se repite', () => {
  for (const tipo of Object.keys(KINDN)) assert.equal(EN_VENTA.filter((it) => KIND[it.id] === tipo).length, 10, tipo);
  assert.equal(new Set(ITEMS.map((it) => it.id)).size, ITEMS.length);
  assert.equal(new Set(ITEMS.map((it) => it.n)).size, ITEMS.length);
  assert.equal(new Set(OBJETOS_DE_PAREJA.map((it) => it.d)).size, OBJETOS_DE_PAREJA.length);
});

test('el código de red distingue todos los objetos y el de los primeros 100 no cambia', () => {
  ITEMS.forEach((_, i) => {
    for (const [q, sd] of [
      [0, 0],
      [3, 9999],
    ]) {
      assert.deepEqual(idec(icode(i, q, sd)), { i, q, sd });
      if (i < 100) assert.equal(icode(i, q, sd), i + 100 * q + 1000 * sd);
    }
    for (const puntos of [1, 100, 999]) assert.deepEqual(leerDesgaste(codificarDesgaste(i, puntos)), { i, puntos });
    if (i < 100) assert.equal(codificarDesgaste(i, 41.9), i + 4100);
  });
  assert.equal(rollAff(ITEMS.indexOf(ITEM.anilloEclipse), 3, 5).x.length, 4);
});

test('en la partida suman sus estadísticas, se gastan y el gasto llega con su nombre', () => {
  const { P } = partida(jugador('luchador', { lo: ['cascoVerdugo', 'manoAsedio'], lq: [] }));
  P.lvl = 1;
  const antes = pstats(P);
  P.lvl = 20;
  const sin = pstats(partida(Object.assign(jugador('luchador'))).P);
  assert.equal(antes.maxsh, sin.maxsh);
  assert.equal(pstats(P).maxsh - sin.maxsh, ITEM.manoAsedio.s.sh);
  gastar(P, 'golpe', 4);
  assert.deepEqual(desgasteDe(Object.assign([], { 40: infoDesgaste(P) })), { cascoVerdugo: 6, manoAsedio: 6 });
});

test('se compran, dicen con qué arma van y se guardan en el perfil', () => {
  const p = normProf({ gold: 5000 }),
    vm = crearTiendaVM({ leer: () => p, guardar() {} }),
    enTienda = (id) => vm.estado().objetos.find((o) => o.it.id === id);
  assert.equal(enTienda('capaPlasma').pareja, 'Filo de plasma');
  assert.equal(enTienda('filo').pareja, '');
  assert.match(vm.comprar('capaPlasma'), /Compraste Capa de plasma/);
  assert.equal(normProf(JSON.parse(JSON.stringify(p))).items.capaPlasma, 1);
});

test('escudos con los escudos; armaduras, capas y escudos con hueco para piedra', () => {
  for (const it of OBJETOS_DE_PAREJA) {
    if (it.tipo === 'mano') assert.equal(segmentoDe(it.id), 'escudo');
    assert.equal(!!SOCK[it.id], ['armadura', 'capa', 'mano'].includes(it.tipo), it.id);
  }
});

test('cada pieza tiene su propio icono', () => {
  const dibujos = OBJETOS_DE_PAREJA.map((it) => {
    const g = pxGrid(16);
    ICONOS_DE_PAREJA[it.id](g);
    return JSON.stringify(g);
  });
  assert.equal(new Set(dibujos).size, OBJETOS_DE_PAREJA.length);
});
