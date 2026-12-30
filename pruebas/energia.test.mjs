import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENER, energiaMaxima, regeneracionDeEnergia } from '../client/js/dominio/heroes/energia.js';
import { ROLE_IDS } from '../client/js/dominio/heroes/heroes.js';
import { ITEMS } from '../client/js/dominio/objetos/catalogo.js';
import { KIND } from '../client/js/dominio/objetos/equipo.js';
import { upS } from '../client/js/dominio/objetos/mejora.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { pasoJugador } from '../client/js/dominio/partida/jugadores.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';
import { crearHeroeVM } from '../client/js/presentacion/menu/heroe/viewmodel.js';
import { crearNivelVM } from '../client/js/presentacion/menu/nivel/viewmodel.js';
import { jugador, partida } from './ayudas.mjs';

const casi = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} no es ${b}`);
const enPartida = (rl, mas, lvl = 20) => {
  const r = partida(jugador(rl, mas));
  r.P.lvl = lvl;
  return r;
};
// Energía que gana en un segundo de partida, empezando de cero.
const gana = (rl, mas, lvl) => {
  const { h, P } = enPartida(rl, mas, lvl);
  P.en = 0;
  for (let i = 0; i < 10; i++) pasoJugador(h, P, 0.1);
  return P.en;
};
const base = (rl, lvl) => ENER[rl].e[2] + ENER[rl].e[3] * (lvl - 1);

test('solo algunos anillos y amuletos dan energía: 1 % los normales y 2 % los de set, y lo dicen', () => {
  const dan = ITEMS.filter((it) => it.s.ren);
  assert.equal(dan.length, 9);
  for (const it of dan) {
    const n = it.set ? 2 : 1;
    assert.ok(['anillo', 'amuleto'].includes(KIND[it.id]), it.id);
    casi(it.s.ren, n / 100);
    assert.ok(it.d.endsWith(` y +${n} % de energía por segundo`), it.id);
  }
});

test('sin objetos cada héroe recupera su energía base, y Kael nada', () => {
  for (const rl of ROLE_IDS) casi(gana(rl, {}, 10), base(rl, 10));
  assert.equal(gana('kael', { lo: ['amuleto', 'anillo'] }, 20), 0);
});

test('los objetos suman una parte de la energía máxima, desde su nivel', () => {
  const max = energiaMaxima(enPartida('mago', {}).P);
  casi(gana('mago', { lo: ['amuleto'] }), base('mago', 20) + max * 0.01);
  casi(gana('mago', { lo: ['danillo', 'hamuleto'] }), base('mago', 20) + max * 0.04);
  casi(gana('mago', { lo: ['amuleto'] }, 12), base('mago', 12));
});

test('el herrero no aumenta la energía por segundo; la efectividad sí la baja', () => {
  assert.equal(upS({ ren: 0.02, hp: 100 }, 9).ren, 0.02);
  casi(pstats(enPartida('mago', { lo: ['danillo'], lq: [[0, 0, 0, 50]] }).P).ren, 0.01);
});

test('los puntos del jugador también la suben', () => {
  const { P } = enPartida('mago', {});
  P.pts = { regeneracion: 10 };
  casi(regeneracionDeEnergia(P, pstats(P).ren), base('mago', 20) + energiaMaxima(P) * 0.01);
});

test('se ve en la partida, en Equipo y en la ficha del héroe', () => {
  const { P } = enPartida('mago', { lo: ['amuleto'] });
  casi(leerJugador(snap().pl[0]).energiaPorSegundo, Math.round(regeneracionDeEnergia(P, 0.01) * 10) / 10);
  const p = normProf({ role: 'mago', slots: 10, items: { danillo: 1, amuleto: 1 }, lo: ['danillo', 'amuleto'] }),
    perfil = { leer: () => p, guardar() {} };
  assert.equal(
    crearEquipoVM(perfil)
      .estado()
      .totales.find((t) => t.n === 'Energía por segundo')?.valor,
    '+3 %',
  );
  assert.match(crearHeroeVM(perfil).estado().basico, /240 energía, \+6 por segundo/);
  p.role = 'kael';
  assert.match(crearHeroeVM(perfil).estado().basico, /no usa energía/);
});

test('la sección del nivel explica cómo se recupera la energía, según el héroe', () => {
  const p = normProf({ role: 'mago' }),
    explica = () => {
      const e = crearNivelVM({ leer: () => p, guardar() {} }).estado().energia;
      return [e.intro, ...e.formas.map((f) => `${f.n}: ${f.d}`)].join('\n');
    };
  for (const parte of [
    'Pira empieza la misión con 6 por segundo',
    '0.1 %',
    'dan 1 %',
    'Hielo, 2 %',
    '20 más',
    '1.5 s',
    '50 %',
    '60 s',
  ])
    assert.ok(explica().includes(parte), parte);
  p.role = 'kael';
  assert.match(explica(), /Kael no usa energía/);
  assert.match(explica(), /recupera 20 % de su vida/);
});
