import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { FUERZA, SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { svLibres } from '../client/js/dominio/partida/pasivas.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { REVIVIR, faltaParaVolver, pasoRevivir } from '../client/js/dominio/partida/revivir.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { vistaEspectador } from '../client/js/presentacion/hud/espectador/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const RETORNO = SVP.findIndex((s) => s.id === 'retorno');
// El primero cae y su compañero sigue en pie, lejos o dentro de su círculo.
function caida({ nivel = 0, cerca = false, cuantos = 2, wm = [0, 0] } = {}) {
  semilla(7);
  const j = partida(...['mago', 'tanque', 'soporte'].slice(0, cuantos).map((r) => jugador(r, { wm }))),
    { h, P } = j;
  if (nivel) P.sv = { [RETORNO]: nivel };
  for (let k = 0; k < 9 && !P.dead; k++) {
    P.bf.inv = 0;
    dmgPlayer(P, 1e6, 't', 0);
  }
  assert.equal(P.dead, 1);
  for (const Q of h.pl.slice(1)) Object.assign(Q, { x: P.dx + (cerca ? 20 : 900), y: P.dy });
  return j;
}
const vivos = (h) => h.pl.filter((P) => !P.dead && !P.left);
// Segundos que tarda en levantarse, o null si en ese tiempo no se levantó.
function cuantoTarda({ h, P }, tope = 60) {
  for (let t = 0; t < tope; t += 0.05) {
    pasoRevivir(h, vivos(h), 0.05);
    if (!P.dead) return t + 0.05;
  }
  return null;
}
const casi = (a, b) => assert.ok(Math.abs(a - b) < 0.11, `${a} ≈ ${b}`);

test('en equipo, si nadie llega, vuelve solo donde cayó con poca vida', () => {
  const j = caida();
  casi(cuantoTarda(j), REVIVIR.solo.tarda);
  casi(j.P.hp / pstats(j.P).maxhp, REVIVIR.solo.vida);
  assert.deepEqual([j.P.x, j.P.y, j.P.bf.inv], [j.P.dx, j.P.dy, REVIVIR.solo.inmune]);
});

test('que lo revivan sigue siendo más rápido y da más vida', () => {
  const j = caida({ cerca: true });
  casi(cuantoTarda(j), REVIVIR.ayuda.tarda);
  casi(j.P.hp / pstats(j.P).maxhp, REVIVIR.ayuda.vida);
});

test('Retorno Veloz acorta las dos esperas, más con cada nivel', () => {
  for (let nivel = 1; nivel <= 5; nivel++) {
    const queda = 1 - 0.3 * FUERZA[nivel];
    casi(cuantoTarda(caida({ nivel })), REVIVIR.solo.tarda * queda);
    casi(cuantoTarda(caida({ nivel, cerca: true })), REVIVIR.ayuda.tarda * queda);
  }
});

test('cada caída empieza la cuenta desde cero', () => {
  const j = caida();
  cuantoTarda(j, 20);
  j.P.dead = 0;
  j.P.hp = 1;
  j.P.bf = {};
  for (let k = 0; k < 9 && !j.P.dead; k++) dmgPlayer(j.P, 1e6, 't', 0);
  casi(cuantoTarda(j), REVIVIR.solo.tarda);
});

test('si caen todos, pierden aunque falte poco para volver', () => {
  const { h, P } = caida();
  P.cae = REVIVIR.solo.tarda - 0.01;
  h.pl[1].dead = 1;
  hostTick(0.05);
  assert.deepEqual([h.st, h.win, P.dead], ['over', 0, 1]);
});

test('en Enfrentamiento nadie vuelve, y con la nave despegando tampoco', () => {
  const nave = caida();
  nave.h.ex = { t: 9, go: 8 };
  assert.equal(cuantoTarda(nave), null);
  const w = WORLDS.findIndex((W) => W.maps?.some((m) => m.pvp)),
    j = caida({ wm: [w, WORLDS[w].maps.findIndex((m) => m.pvp)] });
  assert.equal(cuantoTarda(j), null);
  assert.equal(faltaParaVolver(j.h, j.P), 0);
  assert.ok(!svLibres(j.P).includes(RETORNO));
});

test('el «?» solo la ofrece con compañeros', () => {
  const { h, P } = caida({ cuantos: 2 });
  assert.ok(svLibres(P).includes(RETORNO));
  h.pl[1].left = 1;
  assert.ok(!svLibres(P).includes(RETORNO));
});

test('la pantalla dice cuánto falta', () => {
  const { h, P } = caida();
  P.cae = 12.4;
  const nota = () => vistaEspectador({ G: snap(), idx: 0, sigue: 1 }).nota;
  assert.equal(leerJugador(snap().pl[0]).vuelve, 18);
  assert.equal(leerJugador(snap().pl[1]).vuelve, 0);
  assert.match(nota(), /Vuelves solo en 18 s, con poca vida/);
  P.rev = 2.5;
  assert.match(nota(), /Te reviven: 50 %.*18 s/);
  h.pl[1].left = 1;
  assert.equal(leerJugador(snap().pl[0]).vuelve, 0);
});
