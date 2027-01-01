import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WH, ZN } from '../client/js/dominio/mundos/mapa.js';
import { METEO, METEORITOS } from '../client/js/dominio/mundos/meteoritos.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { alcanzable, tocaRoca } from '../client/js/dominio/mundos/obstaculos.js';
import { entrarGuarida } from '../client/js/dominio/partida/crear.js';
import { dmgMon, killMon } from '../client/js/dominio/partida/dano.js';
import { crearEntrenamiento } from '../client/js/dominio/partida/entrenamiento.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { hordeTick, spawnMon } from '../client/js/dominio/partida/grupos.js';
import { centroDelGrupo, pasoMeteorito, sortearMeteorito } from '../client/js/dominio/partida/meteorito.js';
import { ataquesGuardian } from '../client/js/dominio/partida/meteorito-guardianes.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const vivos = (h) => h.pl.filter((P) => !P.dead && !P.left);
// Corre solo el meteorito, sin el resto de la partida.
const pasar = (h, s) => {
  for (let t = 0; t < s; t += 0.05) {
    h.t += 0.05;
    pasoMeteorito(h, vivos(h), 0.05);
  }
};
function listo(tipo, ...js) {
  semilla(5 + tipo);
  const juego = partida(...js),
    { h } = juego;
  h.t = 20;
  h.mons = [];
  h.pl.forEach((P) => Object.assign(P, { x: 1200, y: WH / 2 + 300, hp: pstats(P).maxhp, lastHit: 20 }));
  h.meteo = { tipo, fase: 'espera', y: WH };
  return juego;
}
const enTierra = (tipo, ...js) => {
  const juego = listo(tipo, ...js);
  pasar(juego.h, METEO.aviso + 0.2);
  assert.equal(juego.h.meteo.fase, 'roca');
  return juego;
};

test('cae en cerca del 35 % de las partidas, de los 6 tipos, y nunca en Enfrentamiento', () => {
  semilla(3);
  partida(jugador('mago'));
  const N = 6000,
    salen = Array.from({ length: N }, sortearMeteorito).filter(Boolean);
  assert.ok(Math.abs(salen.length / N - 0.35) < 0.03, `${salen.length / N}`);
  assert.equal(new Set(salen.map((M) => M.tipo)).size, 6);
  partida(jugador('mago', { wm: [WORLDS.findIndex((w) => w.id === 'arena'), 0] }));
  assert.ok(Array.from({ length: 200 }, sortearMeteorito).every((M) => M === null));
});

test('no cae en el tutorial ni en la Catacumba', () => {
  Math.random = () => 0.1;
  assert.equal(crearEntrenamiento({ peer: 'p0', s: jugador('mago') }).meteo, null);
  semilla(4);
  const { h } = listo(0, jugador('mago'));
  entrarGuarida(h);
  assert.equal(h.meteo, null);
});

test('busca al grupo más grande de héroes', () => {
  const c = centroDelGrupo([
    { x: 100, y: 100 },
    { x: 1500, y: 1000 },
    { x: 1600, y: 1000 },
    { x: 1550, y: 1090 },
  ]);
  assert.deepEqual([c.x, c.y], [1550, 1030]);
});

test('en todos los mapas cae en un lugar libre y al que se puede llegar', () => {
  for (const [w, mundo] of WORLDS.entries())
    for (const [m, M] of (mundo.maps || []).entries()) {
      if (M.pvp) continue;
      semilla(w * 10 + m);
      const { h, P } = partida(jugador('mago', { wm: [w, m] }));
      for (let k = 0; k < 40; k++) {
        h.gz = Math.floor(Math.random() * ZN);
        h.t = 20;
        h.mons = [];
        P.x = 40 + Math.random() * 2300;
        P.y = 60 + Math.random() * (WH - 120);
        h.meteo = { tipo: 0, fase: 'espera', y: WH };
        pasoMeteorito(h, [P], 0.05);
        if (h.meteo.fase === 'espera') continue;
        assert.ok(!tocaRoca(h.meteo.x, h.meteo.y, 50, h.mid) && alcanzable(h.meteo.x, h.meteo.y, h.mid), M.n);
      }
    }
});

test('avisa, da tiempo de salir y golpea solo a quien se queda en el círculo', () => {
  const { h } = listo(0, jugador('mago'), jugador('luchador'));
  const [A, B] = h.pl;
  pasar(h, 1);
  assert.deepEqual([snap().me[0], snap().me[3]], [0, 0]);
  Object.assign(A, { x: h.meteo.x, y: h.meteo.y });
  // El héroe más lento alcanza a salir desde el centro, incluso con lentitud.
  assert.ok((METEO.aviso - 0.8) * 210 * 0.7 > METEO.radio);
  Object.assign(B, { x: h.meteo.x + METEO.radio + 30, y: h.meteo.y });
  const vida = [A.hp, B.hp];
  pasar(h, METEO.aviso - 0.9);
  assert.ok(A.hp < vida[0] * 0.7 && A.hp > 0);
  assert.ok(A.ft > 0);
  assert.equal(B.hp, vida[1]);
});

test('cada tipo deja su efecto', () => {
  const ver = [
    (P) => P.ft > 0,
    (P) => P.ct > 0 && P.bf.lag > 0,
    (P) => P.psn > 0,
    () => true,
    (P) => P.sh === 0,
    (P) => P.bf.marca > 0,
  ];
  METEORITOS.forEach((T, i) => {
    const { h, P } = listo(i, jugador('mago'));
    pasar(h, 0.1);
    Object.assign(P, { x: h.meteo.x, y: h.meteo.y });
    P.en = 100;
    P.sh = 80;
    const mitad = P.en;
    pasar(h, METEO.aviso);
    if (T.efecto === 'descarga') assert.ok(P.en < mitad);
    else assert.ok(ver[i](P), T.n);
  });
});

test('mientras la roca está en pie, la zona quita vida todo el tiempo; menos a los de cuerpo a cuerpo', () => {
  const { h } = enTierra(4, jugador('mago'), jugador('luchador'), jugador('tirador'));
  const M = h.meteo;
  h.pl.forEach((P, i) =>
    Object.assign(P, { x: M.x + (i === 2 ? METEO.zona + 20 : 60), y: M.y, hp: pstats(P).maxhp, sh: 0, tsh: 0 }),
  );
  pasar(h, 5);
  const perdio = h.pl.map((P) => 1 - P.hp / pstats(P).maxhp);
  assert.ok(Math.abs(perdio[0] - 0.1) < 0.025, `${perdio}`);
  assert.ok(Math.abs(perdio[1] - 0.05) < 0.02, `${perdio}`);
  assert.equal(perdio[2], 0);
  M.m.hp = 0;
  pasar(h, 0.1);
  const vida = h.pl[0].hp;
  pasar(h, 1);
  assert.equal(h.pl[0].hp, vida);
});

test('al pegarle van saliendo monstruos y al final su enemigo especial, que no da oro sino una recompensa por jugador', () => {
  for (const [i, T] of METEORITOS.entries()) {
    const { h } = enTierra(i, jugador('mago'), jugador('luchador'), jugador('tirador'));
    h.pl.forEach((P) => (P.x = 200)); // lejos de la zona
    const M = h.meteo;
    assert.equal(h.mons.length, 1);
    assert.equal(snap().m[0][1], T.roca);
    let antes = 1;
    for (const f of METEO.oleadas) {
      M.m.hp = M.m.mh * (f - 0.01);
      pasar(h, 1.3);
      assert.ok(h.mons.length > antes, `${T.n} ${f}`);
      antes = h.mons.length;
    }
    dmgMon(M.m, 1e6, h.pl[0], pstats(h.pl[0]));
    assert.equal(h.dr.length, 0);
    h.mons = h.mons.filter((m) => m.hp > 0);
    pasar(h, 1.6);
    const G = h.mons[0];
    assert.equal(G.t, T.guardian);
    const oro = h.pl.map((P) => P.gold);
    dmgMon(G, 1e7, h.pl[0], pstats(h.pl[0]));
    assert.equal(h.dr.length, 3);
    assert.ok(h.dr.every((d) => d.t === 'i' || d.t === '?'));
    assert.deepEqual(h.dr.map((d) => d.o).sort(), [0, 1, 2]);
    assert.deepEqual(
      h.pl.map((P) => P.gold),
      oro,
    );
    pasar(h, 0.1);
    assert.equal(M.fase, 'fin');
    h.mons = [];
    pasar(h, 30);
    assert.equal(h.mons.length, 0); // solo uno por partida
  }
});

test('quien ya no puede subir ni evolucionar pasivas recibe un objeto, no oro', () => {
  const { h, P } = listo(0, jugador('mago'));
  Object.assign(P, { sv: { 0: 3, 1: 3, 2: 3, 3: 3 }, se: [], su: [0, 1], sq: 0 });
  for (let k = 0; k < 20; k++) {
    h.dr = [];
    spawnMon('Gb');
    killMon(h.mons.at(-1), P);
    assert.deepEqual(
      h.dr.map((d) => d.t),
      ['i'],
    );
  }
});

test('no cae con un jefe despierto ni con la horda, y la horda espera a que termine', () => {
  const { h } = listo(0, jugador('mago'));
  spawnMon('S');
  pasar(h, 1);
  assert.equal(h.meteo.fase, 'espera');
  h.mons = [];
  h.hd = 1;
  pasar(h, 1);
  assert.equal(h.meteo.fase, 'espera');
  h.hd = 0;
  pasar(h, 1);
  assert.equal(h.meteo.fase, 'cae');
  h.pl[0].y = WH / 2 - 100;
  hordeTick(h, vivos(h), 0.05);
  assert.ok(!h.hd);
  h.meteo.fase = 'fin';
  hordeTick(h, vivos(h), 0.05);
  assert.equal(h.hd, 1);
});

test('los ataques de cada guardián llegan bien formados', () => {
  for (const T of METEORITOS) {
    const { h, P } = listo(0, jugador('mago'));
    spawnMon(T.guardian);
    const m = h.mons[0];
    Object.assign(m, { x: P.x + 100, y: P.y });
    const id = m.id;
    for (let t = 0; t < 12; t += 0.05) ataquesGuardian(h, m, P, [P], 0.05);
    assert.ok(h.aw.length + h.ep.length + h.mons.length > 3, T.n);
    assert.ok(h.mons.length <= 7 && h.mons.every((q) => q.id === id || q.hof === id));
    assert.ok(!/NaN|null,null/.test(JSON.stringify([h.aw, h.ep, m.x, m.y])));
    assert.ok(MON[T.guardian].boss);
  }
});
