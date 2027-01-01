import assert from 'node:assert/strict';
import { test } from 'node:test';
import { energiaMaxima } from '../client/js/dominio/heroes/energia.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { crearEntrenamiento } from '../client/js/dominio/partida/entrenamiento.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { expDeMision, expParaSubir, nivelDe, puntosLibres } from '../client/js/dominio/perfil/nivel.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { crearNivelVM } from '../client/js/presentacion/menu/nivel/viewmodel.js';
import { crearSubidaVM } from '../client/js/presentacion/menu/subida/viewmodel.js';
import { vistaResumen } from '../client/js/presentacion/resumen/viewmodel.js';
import { jugador, partida } from './ayudas.mjs';

const expHasta = (n) => Array.from({ length: n - 1 }, (_, i) => expParaSubir(i + 1)).reduce((a, b) => a + b, 0);
function menu(datos) {
  const p = normProf(datos),
    puerto = { leer: () => p, guardar: () => puerto.guardados++, guardados: 0 };
  return { p, puerto, vm: crearNivelVM(puerto) };
}

test('se empieza en el nivel 1 sin puntos y cada nivel da 1', () => {
  assert.deepEqual([nivelDe(0).nivel, puntosLibres(normProf({}))], [1, 0]);
  assert.equal(nivelDe(99).nivel, 1);
  assert.deepEqual(nivelDe(100), { nivel: 2, lleva: 0, pide: 125 });
  assert.equal(puntosLibres(normProf({ exp: expHasta(6) })), 5);
  assert.deepEqual([nivelDe(1e9).nivel, nivelDe(1e9).pide, puntosLibres(normProf({ exp: 1e9 }))], [50, null, 49]);
});

test('la experiencia depende del nivel del héroe, de ganar y de la dificultad', () => {
  assert.equal(expDeMision({ nivelHeroe: 1, victoria: false, dificultad: 0 }), 0);
  assert.equal(expDeMision({ nivelHeroe: 11, victoria: false, dificultad: 0 }), 100);
  assert.equal(expDeMision({ nivelHeroe: 11, victoria: true, dificultad: 3 }), 400);
});

test('lo jugado antes cuenta una sola vez', () => {
  const p = normProf({ tot: { m: 10, win: 4, k: 0, best: 0 } });
  assert.equal(p.exp, 1100);
  p.tot.m++;
  assert.equal(normProf(JSON.parse(JSON.stringify(p))).exp, 1100);
});

test('repartir: pone, quita y respeta los topes', () => {
  const { p, puerto, vm } = menu({ exp: expHasta(13) }); // 12 puntos
  for (let i = 0; i < 12; i++) vm.mover('vida', 1);
  assert.deepEqual([p.pts.vida, puntosLibres(p), puerto.guardados], [10, 2, 10]);
  vm.mover('ataque', 1);
  vm.mover('ataque', 1);
  vm.mover('armadura', 1);
  assert.deepEqual([p.pts.ataque, p.pts.armadura, vm.estado().libres], [2, undefined, 0]);
  vm.mover('vida', -1);
  assert.equal(vm.estado().aviso, '1 punto por repartir');
  vm.mover('energia', -1);
  vm.mover('nada', 1);
  assert.equal(vm.estado().libres, 1);
});

test('un perfil guardado no puede traer más puntos que su nivel', () => {
  const p = normProf({ exp: 100, pts: { vida: 9, ataque: 9, otra: 3 } });
  assert.deepEqual(p.pts, { vida: 1 });
});

test('los puntos suben las estadísticas en la partida', () => {
  const base = partida(jugador('luchador')).P,
    P = partida(jugador('luchador', { pts: [2, 3, 4, 5, 6, 7, 1] })).P,
    a = pstats(base),
    b = pstats(P),
    sube = (k) => +(b[k] - a[k]).toFixed(4);
  // el ataque trae además el 3 % de las runas
  assert.deepEqual(['maxhp', 'atk', 'ar', 'mr', 'crit', 'ms'].map(sube), [20, 4.12, 5, 6, 0.035, 0.005]);
  assert.equal(energiaMaxima(P) - energiaMaxima(base), 15);
  assert.deepEqual([P.hp, P.en], [b.maxhp, energiaMaxima(P)]);
  assert.equal(snap().pl[0][34][0], 0.5); // la velocidad llega completa a la pantalla
});

test('el anfitrión recorta puntos imposibles, Kael sigue sin energía y la práctica no los usa', () => {
  assert.equal(partida(jugador('mago', { pts: [999, -5, 'x'] })).P.pts.vida, 10);
  assert.deepEqual(partida(jugador('mago', { pts: 'x' })).P.pts, {});
  assert.equal(energiaMaxima(partida(jugador('kael', { pts: [0, 10] })).P), 0);
  assert.deepEqual(crearEntrenamiento({ peer: 'p0', s: jugador('mago', { pts: [10] }) }).pl[0].pts, {});
});

test('al terminar la misión suma experiencia y avisa del nivel nuevo', () => {
  const { h, P } = partida(jugador('mago')),
    p = normProf({});
  P.lvl = 11;
  h.win = 1;
  const g = snap(),
    cobro = cobrarMision(p, {
      g,
      st: g.pl[0],
      resultado: 'Victoria',
      heroe: 'mago',
      gastados: [0, 0, 0, 0],
      ahora: 1,
      fecha: 'hoy',
    });
  assert.deepEqual(cobro.jugador, { exp: 200, nivel: 2, subio: 1, libres: 1 });
  const v = vistaResumen({ g, yo: 0, resultado: 'Victoria', cobro, pvp: false, zonas: 3 });
  assert.match(v.texto, /Subiste al nivel 2 de jugador! Tienes 1 punto por repartir/);
  assert.equal(v.tarjetas.find((t) => t.n === 'Experiencia de jugador').v, '+200');
});

test('la celebración muestra el nivel nuevo y cómo sube cada estadística al poner el punto', () => {
  const { p, puerto } = menu({ exp: expHasta(3), pts: { vida: 1 } }),
    vm = crearSubidaVM(puerto);
  vm.empezar(2);
  const antes = vm.estado(),
    vida = antes.fichas.find((f) => f.id === 'vida');
  assert.deepEqual([antes.desde, antes.nivel, antes.premio, antes.terminado], [2, 3, '+1 punto de estadística', false]);
  assert.match(antes.aviso, /te queda 1 punto/);
  assert.deepEqual([vida.antes, vida.puedeSumar], ['', true]);

  vm.subir('vida');
  const despues = vm.estado(),
    subida = despues.fichas.find((f) => f.id === 'vida');
  assert.deepEqual([p.pts.vida, puerto.guardados], [2, 1]);
  assert.equal(subida.antes, vida.total);
  assert.notEqual(subida.total, vida.total);
  assert.ok(despues.terminado && despues.fichas.every((f) => !f.puedeSumar));
});
