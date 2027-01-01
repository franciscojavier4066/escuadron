import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FRANCO, varianteDe } from '../client/js/dominio/mundos/francotiradores.js';
import { CURM, WH, ZH, mapOf } from '../client/js/dominio/mundos/mapa.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { sirveDePuesto } from '../client/js/dominio/mundos/puestos-de-tiro.js';
import { entrarGuarida } from '../client/js/dominio/partida/crear.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { ESTADO, esFranco, pasoFrancotiradores, turnoFranco } from '../client/js/dominio/partida/francotirador.js';
import { pasoMonstruos } from '../client/js/dominio/partida/monstruos.js';
import { pasoProyectiles } from '../client/js/dominio/partida/proyectiles.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { ALERTA, crearAlertaFrancoVM } from '../client/js/presentacion/hud/francotirador/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const DT = 0.05;
const francos = (h) => h.mons.filter(esFranco);
const mision = (wm, df = 0, ...roles) => {
  semilla(5);
  const juego = partida(...(roles.length ? roles : ['tirador']).map((rl) => jugador(rl, { wm, df })));
  juego.h.t = FRANCO.inicio + 1;
  pasoFrancotiradores(juego.h);
  return juego;
};
// Un francotirador y un héroe quietos, frente a frente y sin rocas.
const duelo = (df = 0, wm = [0, 1], ...roles) => {
  const juego = mision(wm, df, ...roles),
    { h } = juego,
    m = francos(h)[0];
  mapOf(h.mid).length = 0;
  h.mons = [m];
  Object.assign(m, { x: 600, y: h.pl[0].y, puesto: { x: 600, y: h.pl[0].y } });
  h.pl.forEach((P, i) => Object.assign(P, { x: 1100, y: m.y + i * 60 }));
  return { ...juego, m };
};
// Corre su turno hasta que cambie de estado. Devuelve los segundos que tardó.
const hastaCambiar = (h, m, dt = DT) => {
  const antes = m.estado;
  let t = 0;
  while (m.estado === antes && t < 30) {
    turnoFranco(h, m, h.pl, dt);
    t += dt;
  }
  return t;
};

const MAPAS = WORLDS.flatMap((w, i) => (w.maps || []).map((m, k) => ({ m, wm: [i, k] })));
for (const { m: mapa, wm } of MAPAS)
  test(`${mapa.n}: ${mapa.pvp || mapa.vigilia ? 'sin francotiradores' : 'exactamente 6, en puestos distintos y donde se puede llegar'}`, () => {
    for (let s = 1; s <= 4; s++) {
      semilla(s);
      const { h, P } = partida(jugador('mago', { wm }));
      hostTick(DT);
      const L = francos(h);
      assert.equal(L.length, mapa.pvp || mapa.vigilia ? 0 : 6);
      L.forEach((m, i) => {
        assert.equal(m.t, varianteDe(CURM).t);
        assert.ok(sirveDePuesto(m.puesto, m.zona, h.mid), `puesto ${i}`);
        assert.ok(Math.hypot(m.x - P.x, m.y - P.y) > 350);
        for (const q of L.slice(i + 1)) assert.ok(Math.hypot(m.x - q.x, m.y - q.y) > 160);
      });
      if (mapa.z >= 3) assert.ok(!L.length || new Set(L.map((m) => m.zona)).size >= 3);
    }
  });

test('siguen siendo 6 al avanzar la partida, los que caen no vuelven y la Catacumba trae los suyos', () => {
  const { h, P } = mision([0, 4], 2);
  for (let k = 0; k < 40; k++) hostTick(DT);
  assert.equal(francos(h).length, 6);
  killMon(francos(h)[0], P);
  for (let k = 0; k < 40; k++) hostTick(DT);
  assert.equal(francos(h).length, 5);
  entrarGuarida(h);
  pasoFrancotiradores(h);
  assert.deepEqual(
    francos(h).map((m) => m.t),
    Array(6).fill('Fd'),
  );
});

test('no hay en el tutorial y se retiran al vencer al jefe', () => {
  semilla(1);
  const { h } = partida(jugador('mago'));
  h.tt = {};
  pasoFrancotiradores(h);
  assert.equal(francos(h).length, 0);
  h.tt = null;
  pasoFrancotiradores(h);
  h.ex = { x: 0, y: 0, t: 0, go: 0 };
  pasoFrancotiradores(h);
  assert.equal(francos(h).length, 0);
});

test('pasa por MOVE, AIM, FIRE y REPOSITION, y vuelve a empezar', () => {
  for (let df = 0; df < 4; df++) {
    const { h, m } = duelo(df);
    assert.equal(m.estado, ESTADO.MOVE);
    hastaCambiar(h, m);
    assert.equal(m.estado, ESTADO.AIM);
    const donde = { x: m.x, y: m.y },
      apunta = hastaCambiar(h, m);
    assert.equal(m.estado, ESTADO.FIRE);
    assert.ok(Math.abs(apunta - FRANCO.apunta[df]) <= DT + 1e-9);
    assert.deepEqual({ x: m.x, y: m.y }, donde);
    assert.equal(h.ep.length, 1);
    assert.equal(h.sev.at(-1)[1], 'rf');
    hastaCambiar(h, m);
    assert.equal(m.estado, ESTADO.REPOSITION);
    const espera = hastaCambiar(h, m);
    assert.equal(m.estado, ESTADO.MOVE);
    assert.ok(Math.abs(espera - FRANCO.espera[df]) <= DT + 1e-9);
    assert.ok(Math.hypot(m.x - donde.x, m.y - donde.y) > 150, 'cambia de lugar');
    assert.equal(h.ep.length, 1);
  }
});

test('más difícil: apunta más rápido, recarga antes y pega más', () => {
  const baja = (L) => L.every((v, i) => !i || v < L[i - 1]);
  assert.ok(baja(FRANCO.apunta) && baja(FRANCO.espera));
  const dano = [0, 1, 2, 3].map((df) => francos(mision([0, 0], df).h)[0].dmg);
  assert.ok(baja([...dano].reverse()), dano.join());
});

test('no apunta a quien está lejos, tras una roca o en una zona que no se ha abierto', () => {
  const { h, P, m } = duelo();
  const sigue = (que) => {
    for (let k = 0; k < 20; k++) turnoFranco(h, m, h.pl, DT);
    assert.equal(m.estado, ESTADO.MOVE, que);
  };
  P.x = m.x + FRANCO.alcance + 50;
  sigue('lejos');
  P.x = m.x + 500;
  mapOf(h.mid).push({ x: m.x + 250, y: m.y, r: 60 });
  sigue('roca');
  mapOf(h.mid).length = 0;
  m.zona = 1;
  sigue('zona cerrada');
  assert.ok(!snap().m.some((x) => x[0] === m.id));
  m.zona = 0;
  turnoFranco(h, m, h.pl, DT);
  assert.equal(m.estado, ESTADO.AIM);
  assert.ok(snap().m.some((x) => x[0] === m.id));
});

test('los de zonas cerradas esperan en su zona: el paso cerrado no los empuja', () => {
  const { h } = mision([0, 0]);
  const antes = francos(h).map((m) => [m.x, m.y]);
  h.mons = francos(h);
  h.pl[0].x = 20;
  h.t = 0;
  for (let k = 0; k < 20; k++) pasoMonstruos(h, h.pl, DT);
  assert.deepEqual(
    h.mons.filter(esFranco).map((m) => [m.x, m.y]),
    antes,
  );
});

test('el láser sigue al héroe y al final se queda fijo: moverse a tiempo salva', () => {
  const { h, P, S, m } = duelo();
  hastaCambiar(h, m);
  P.y += 200;
  turnoFranco(h, m, h.pl, DT);
  assert.ok(Math.abs(m.ta - Math.atan2(200, 500)) < 0.01);
  while (m.et < FRANCO.apunta[0] * FRANCO.fija) turnoFranco(h, m, h.pl, DT);
  P.y -= 100;
  hastaCambiar(h, m);
  for (let k = 0; k < 40; k++) pasoProyectiles(h, h.pl, DT);
  assert.equal(P.hp, S.maxhp);
  assert.equal(h.ep.length, 0);
});

test('la bala no atraviesa a nadie aunque vaya rápido, pega fuerte y nunca mata de un golpe a un héroe sano', () => {
  for (let df = 0; df < 4; df++)
    for (const rl of ['mago', 'tanque', 'soporte', 'tirador', 'luchador']) {
      const { h, P, m } = duelo(df, [0, 1], rl),
        { maxhp } = pstats(P);
      P.hp = maxhp;
      P.egc = 1e9; // sin el escudo propio del tanque
      hastaCambiar(h, m);
      hastaCambiar(h, m);
      for (let k = 0; k < 40; k++) pasoProyectiles(h, h.pl, DT);
      const parte = 1 - P.hp / maxhp;
      assert.ok(parte > 0.12 && parte <= FRANCO.tope, `${rl} ${df}: ${parte}`);
    }
});

test('aturdirlo mientras apunta le corta el disparo', () => {
  const { h, m } = duelo();
  hastaCambiar(h, m);
  m.stun = 1;
  turnoFranco(h, m, h.pl, DT);
  assert.equal(m.estado, ESTADO.REPOSITION);
  assert.equal(h.ep.length, 0);
});

test('si el héroe al que apunta cae, deja de apuntar; Provocar lo atrae', () => {
  const { h, m } = duelo(0, [0, 1], 'mago', 'tanque');
  hastaCambiar(h, m);
  assert.equal(m.presa, h.pl[0]);
  h.pl[0].dead = 1;
  turnoFranco(h, m, h.pl, DT);
  assert.equal(m.estado, ESTADO.MOVE);
  h.pl[0].dead = 0;
  Object.assign(m, { taunt: 3, tp: h.pl[1] });
  turnoFranco(h, m, h.pl, DT);
  assert.equal(m.presa, h.pl[1]);
});

test('cada mundo tiene su variante y su bala deja su efecto', () => {
  const efecto = {
    ceniza: (P) => P.ft > 0,
    peste: (P) => P.psn > 0,
    glaciar: (P) => P.ct > 0,
    tormenta: (P) => P.en < 50,
    vacio: (P) => !P.sh,
    carmesi: (P) => P.bf.marca > 0,
    abismo: (P) => P.ft > 0,
  };
  const vistos = new Set();
  WORLDS.forEach((w, i) => {
    if (!w.maps || w.maps[0].pvp || w.maps[0].vigilia) return;
    const { h, P, m } = duelo(0, [i, 0], 'mago');
    vistos.add(m.t);
    assert.ok(MON[m.t].franco);
    Object.assign(P, { en: 50, sh: 500 });
    if (w.id !== 'vacio') P.sh = 0;
    hastaCambiar(h, m);
    hastaCambiar(h, m);
    for (let k = 0; k < 40; k++) pasoProyectiles(h, h.pl, DT);
    assert.ok(efecto[w.id](P), w.id);
  });
  assert.equal(vistos.size, Object.keys(efecto).length);
});

test('por la red viaja a quién apunta y cuánto lleva cargado, y la bala no se repite', () => {
  const { h, m } = duelo(0, [0, 1], 'mago', 'tanque', 'soporte', 'sable', 'kael');
  assert.equal(snap().fr, null);
  hastaCambiar(h, m);
  for (let k = 0; k < 16; k++) turnoFranco(h, m, h.pl, DT);
  let [fila] = snap().fr;
  assert.deepEqual([fila[0], fila[5]], [m.id, 0]);
  assert.ok(fila[4] >= 48 && fila[4] <= 52);
  assert.ok(JSON.stringify(snap().fr).length < 40);
  hastaCambiar(h, m);
  [fila] = snap().fr;
  assert.ok(fila[4] > 100);
  assert.equal(h.ep.length, 1);
  assert.equal(snap().ep.length, 0);
});

test('alerta: una sola aunque apunten varios, y otra cuando pasa la espera', () => {
  const vm = crearAlertaFrancoVM(),
    mira = (id, quien = 0, carga = 10) => [id, 0, 0, 0, carga, quien];
  assert.equal(vm.revisar('m', null, 0, 0), null);
  assert.equal(vm.revisar('m', [mira(1, 2)], 0, 1), null, 'le apunta a otro');
  assert.equal(vm.revisar('m', [mira(1)], 0, 2).texto, '¡Alerta! Te está disparando un francotirador.');
  assert.equal(vm.revisar('m', [mira(1), mira(2)], 0, 2.5), null);
  assert.equal(vm.revisar('m', [mira(1), mira(2), mira(3)], 0, 3), null);
  assert.equal(vm.revisar('m', [mira(1), mira(2), mira(3)], 0, 2 + ALERTA.cada + 1), null, 'siguen siendo los mismos');
  assert.equal(vm.revisar('m', [mira(1, 0, 150)], 0, 20), null, 'ya disparó');
  assert.ok(vm.revisar('m', [mira(1)], 0, 21));
  assert.ok(vm.revisar('otra', [mira(1)], 0, 22), 'otra misión empieza de cero');
  assert.match(vm.revisar('base', [mira(1, -1)], 0, 23).texto, /a la base/);
});

// Lo que hace durante `seg` segundos, con todo el turno de los monstruos. `cada(k)` mueve al héroe.
const correr = (h, seg, cada = () => {}) => {
  for (let k = 0; k < seg / DT; k++) {
    h.t += DT;
    cada(k);
    pasoMonstruos(h, h.pl, DT);
  }
};
const disparos = (h) => h.sev.filter((e) => e[1] === 'rf').length;

test('el que ya vio a un héroe no lo pierde: lo sigue de zona en zona y le vuelve a disparar', () => {
  const { h, P, m } = duelo();
  h.gz = 2;
  h.hordas = null;
  hastaCambiar(h, m);
  assert.equal(m.caza, P);
  P.x = 1200;
  P.y = m.y - 2600;
  assert.ok(Math.hypot(P.x - m.x, P.y - m.y) > 2500);
  h.sev = [];
  let tiros = 0;
  correr(h, 40, () => {
    P.hp = 1e6;
    if (!h.sev.length) return;
    tiros += disparos(h);
    h.sev = [];
  });
  assert.ok(Math.hypot(P.x - m.x, P.y - m.y) < FRANCO.alcance);
  assert.ok(tiros >= 3, `${tiros} disparos`);
});

test('huir corriendo no basta: lo alcanza cuando se detiene', () => {
  const { h, P, m } = duelo();
  h.gz = 2;
  hastaCambiar(h, m);
  correr(h, 12, () => (P.y -= 235 * DT));
  assert.ok(Math.hypot(P.x - m.x, P.y - m.y) < 2000);
  correr(h, 8);
  assert.ok(Math.hypot(P.x - m.x, P.y - m.y) < FRANCO.alcance);
});

test('persigue al que vio primero aunque otro esté más cerca, y lo suelta cuando cae', () => {
  const { h, m } = duelo(0, [0, 1], 'mago', 'tanque'),
    [A, B] = h.pl;
  hastaCambiar(h, m);
  assert.equal(m.caza, A);
  B.x = m.x + 100;
  Object.assign(m, { estado: ESTADO.MOVE, et: 0 });
  turnoFranco(h, m, h.pl, DT);
  assert.equal(m.presa, A);
  A.dead = 1;
  turnoFranco(h, m, h.pl, DT);
  assert.equal(m.caza, null);
  m.et = FRANCO.camino;
  turnoFranco(h, m, h.pl, DT);
  assert.equal(m.caza, B);
});

test('no cruza un portón cerrado por perseguir y busca un puesto con tiro limpio', () => {
  for (let s = 1; s <= 10; s++) {
    semilla(s);
    const { h, P, m } = duelo();
    hastaCambiar(h, m);
    P.y = WH - ZH + 80;
    correr(h, 15, () => (P.hp = 1e6));
    assert.ok(m.y > WH - ZH && m.y < WH, `semilla ${s}`);
    assert.ok(Math.hypot(m.puesto.x - P.x, m.puesto.y - P.y) <= FRANCO.pierde);
  }
});
