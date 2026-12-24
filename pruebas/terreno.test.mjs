import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blancoAutomatico } from '../client/js/dominio/heroes/basico.js';
import { DIF } from '../client/js/dominio/mundos/dificultad.js';
import { CURM, WH, setMap } from '../client/js/dominio/mundos/mapa.js';
import { MATERIALES } from '../client/js/dominio/mundos/materiales.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { grupoDe } from '../client/js/dominio/mundos/poblacion.js';
import { ganadosDe, mapOpen } from '../client/js/dominio/mundos/progreso.js';
import { AGARRE, enLiso, resbalar, zonasLisas } from '../client/js/dominio/mundos/terreno/lisas.js';
import { LOSA, esFragil, franjas, losaEn, lugarLosa } from '../client/js/dominio/mundos/terreno/losas.js';
import { enFogata, fogatas, vientoEn } from '../client/js/dominio/mundos/terreno/viento.js';
import { botinMapa } from '../client/js/dominio/partida/botin-mapa.js';
import { dmgMon, killMon } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { turnoPropio } from '../client/js/dominio/partida/glaciar/enemigos.js';
import { hordeTick, spawnMon } from '../client/js/dominio/partida/grupos.js';
import { pasoJugador } from '../client/js/dominio/partida/jugadores.js';
import { sortearMeteorito } from '../client/js/dominio/partida/meteorito.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { dejarCharco } from '../client/js/dominio/partida/terreno/charcos.js';
import { pasoLosas } from '../client/js/dominio/partida/terreno/losas.js';
import { fundirEnPiel } from '../client/js/dominio/perfil/arsenal.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const GLACIAR = WORLDS.findIndex((w) => w.id === 'glaciar');
const [SENDERO, CAVERNA, PUENTE, CAMARA, SANTUARIO] = [0, 1, 2, 3, 4];
const enMapa = (m, df = 0, ...mas) => {
  semilla(11 + m);
  const juego = partida(jugador('tanque', { wm: [GLACIAR, m], df }), ...mas);
  juego.h.mons = [];
  juego.h.pk = [];
  juego.h.t = 30;
  // Cada jugador manda su propia posición: se cambia en los dos lados.
  const ir = (x, y) => [juego.P, juego.presencia[0]].forEach((o) => Object.assign(o, { x, y }));
  return { h: juego.h, A: juego.P, ir };
};
const nacer = (h, t, x, y) => {
  spawnMon(t);
  return Object.assign(h.mons[h.mons.length - 1], { x, y, cd: 0 });
};

test('Glaciar Eco tiene 5 mapas en cadena: ganar uno abre el siguiente', () => {
  const W = WORLDS[GLACIAR];
  assert.equal(W.maps.length, 5);
  const p = normProf({ wp: { ceniza: [0, 0, 0, 0, 0], glaciar: [0, -1, -1, -1, -1] } });
  assert.deepEqual(
    W.maps.map((_, m) => mapOpen(p, GLACIAR, m)),
    [true, true, false, false, false],
  );
});

test('quien ya había ganado el Santuario lo conserva ganado y abierto', () => {
  assert.deepEqual(ganadosDe(WORLDS[GLACIAR], [2]), [-1, -1, -1, -1, 2]);
  const p = normProf({ wp: { ceniza: [0, 0, 0, 0, 0], glaciar: [2] } });
  assert.deepEqual(p.wp.glaciar, [-1, -1, -1, -1, 2]);
  assert.ok(mapOpen(p, GLACIAR, SANTUARIO) && !mapOpen(p, GLACIAR, CAVERNA));
});

test('cada mapa con enemigos propios usa monstruos que existen', () => {
  for (const w of WORLDS)
    for (const m of w.maps || []) {
      for (const t of [...(m.mon || []).flat(), ...(m.horda || []), ...(m.llama || []), ...(m.arena ? [m.arena.jefe] : [])])
        assert.ok(MON[t], `${m.n}: ${t}`);
    }
  const g = Array.from({ length: 200 }, () => grupoDe([['Go', 'Te', 'Cr']], 0, 8));
  assert.ok(g.every((x) => x.filter((t) => t === 'Go').length <= 2 && x.filter((t) => t === 'Te').length <= 1));
});

test('en hielo liso se tarda más en frenar', () => {
  setMap(GLACIAR, SENDERO);
  const z = zonasLisas('a')[0];
  assert.ok(enLiso('a', z.x, z.y));
  const frena = (a) => {
    let v = 200;
    for (let i = 0; i < 6; i++) v = resbalar(v, 0, a, 0.05);
    return v;
  };
  assert.ok(frena(AGARRE.liso) > frena(AGARRE.normal) * 2);
});

test('la ventisca sopla 5 s cada 18 s y la fogata recarga 25 % más energía', () => {
  setMap(GLACIAR, CAVERNA);
  assert.ok(!vientoEn('v', 3).activa && vientoEn('v', 19).activa && !vientoEn('v', 24).activa);
  const recarga = (lejos) => {
    const { h, A, ir } = enMapa(CAVERNA),
      f = fogatas(h.mid)[0];
    ir(f.x + lejos, f.y);
    A.en = 0;
    assert.equal(enFogata(h.mid, A.x, A.y), !lejos);
    pasoJugador(h, A, 0.1);
    return A.en;
  };
  assert.ok(Math.abs(recarga(0) / recarga(400) - 1.25) < 0.01);
});

test('una losa frágil aguanta 2 s, queda abierta 8 s hiriendo y se cierra', () => {
  const { h, A, ir } = enMapa(PUENTE),
    i = Array.from({ length: 40 }, (_, k) => losaEn(60 + k * LOSA.lado, franjas()[0] + 10)).find(
      (n) => n >= 0 && esFragil(h.mid, n),
    );
  const c = lugarLosa(i);
  ir(c.x, c.y);
  const pasar = (s) => {
    for (let t = 0; t < s; t += 0.05) pasoLosas(h, h.pl, 0.05);
  };
  pasar(1.8);
  assert.equal(h.ls.get(i).rota, 0);
  pasar(0.4);
  assert.equal(h.ls.get(i).rota, 1);
  A.hp = pstats(A).maxhp;
  pasoJugador(h, A, 0.1);
  assert.ok(A.hp < pstats(A).maxhp && A.bf.lag > 0);
  ir(60, WH - 60);
  pasar(8.2);
  assert.ok(!h.ls.has(i));
});

test('viento, losas y arena toman los valores que diga cada mapa', () => {
  const W = WORLDS[GLACIAR].maps[CAVERNA],
    antes = W.viento;
  W.viento = { cada: 10, dura: 2, heroe: 150 };
  setMap(GLACIAR, CAVERNA);
  assert.ok(vientoEn('v', 11).activa && !vientoEn('v', 12.5).activa);
  assert.deepEqual([CURM.viento.heroe, CURM.viento.monstruo, fogatas('v').length], [150, 45, 0]);
  W.viento = antes;
  setMap(GLACIAR, CAVERNA);
});

test('la Cámara: tres oleadas, círculo que se cierra, mini-jefe, sin meteorito ni horda', () => {
  const { h, A } = enMapa(CAMARA, 1);
  assert.ok(Array.from({ length: 100 }, sortearMeteorito).every((M) => M === null));
  const radios = [],
    olas = new Set();
  for (let k = 0; k < 6000 && !h.ex; k++) {
    Object.assign(A, { hp: 1e6, dead: 0 });
    hostTick(0.05);
    if (h.cam) {
      olas.add(h.cam.ola);
      radios.push(h.cam.r);
    }
    for (const m of [...h.mons]) if (Math.random() < 0.05) killMon(m, A);
  }
  hordeTick(h, h.pl, 0.05);
  assert.ok(!h.hd);
  assert.deepEqual([...olas], [0, 1, 2, 3, 4]);
  assert.ok(radios.at(-1) < radios[0] && h.ex);
  assert.ok(A.mtr[1] >= 3 && A.mtr[1] <= 5);
});

test('fuera del círculo la tormenta hiere', () => {
  const { h, A, ir } = enMapa(CAMARA);
  h.cam = { ola: 1, fase: 'pelea', t: 0, cola: ['Cr'], sale: 99, r: 300 };
  ir(60, 60);
  A.hp = pstats(A).maxhp;
  for (let k = 0; k < 20; k++) hostTick(0.05);
  assert.ok(A.hp < pstats(A).maxhp * 0.99);
});

test('oro y materiales: nada de material en Normal, siempre el máximo en Diabólico', () => {
  for (const [m, M] of WORLDS[GLACIAR].maps.entries())
    for (const df of [0, 1, 2, 3]) {
      const { h, A } = enMapa(m, df),
        oro = A.gold;
      botinMapa(h);
      const gano = (A.gold - oro) / DIF[df].gold;
      assert.ok(gano >= M.oro[0] - 1 && gano <= M.oro[1] + 1, `${M.n} ${gano}`);
      if (!M.mat || df < 1) assert.ok(!A.mtr);
      else {
        const [cual, min, max] = M.mat;
        assert.ok(A.mtr[cual] >= (df === 3 ? max : min) && A.mtr[cual] <= max);
      }
    }
});

test('los materiales se funden en pieles de hielo', () => {
  const p = normProf({});
  for (const [i, M] of MATERIALES.entries()) {
    p[M.clave] = M.cuesta;
    const antes = p.pie;
    assert.ok(fundirEnPiel(p, i));
    assert.deepEqual([p.pie, p[M.clave]], [antes + 1, 0]);
    assert.ok(!fundirEnPiel(p, i));
  }
});

test('Lanzador, Gólem y Sombra: charco, onda con aviso y doble', () => {
  const { h, A } = enMapa(CAVERNA);
  Object.assign(A, { x: 1200, y: 2500 });
  turnoPropio(h, nacer(h, 'Lc', 1200, 2250), A, h.pl, 0.05);
  assert.ok(h.ep.some((e) => e.charco));
  const G = nacer(h, 'Go', 1200, 2400);
  G.on = 0;
  turnoPropio(h, G, A, h.pl, 0.05);
  assert.ok(h.aw.at(-1).emp > 0 && h.aw.at(-1).t === 0.8);
  const S = nacer(h, 'So', 1300, 2500);
  turnoPropio(h, S, A, h.pl, 0.05);
  const C = h.mons.at(-1);
  assert.deepEqual([C.t, C.hp, C.de], ['Cl', 1, S.id]);
  const n = h.aw.length;
  dmgMon(C, 5, A, pstats(A));
  assert.equal(h.aw.length, n + 1);
  assert.equal(blancoAutomatico({ rl: 'tanque', x: 0, y: 0, destino: null }, [{ x: 20, y: 0, r: 16, t: 'Cl' }]), null);
});

test('el Tejedor protege al aliado con más vida', () => {
  const { h, A } = enMapa(PUENTE),
    T = nacer(h, 'Te', 1200, 2500),
    G = nacer(h, 'Go', 1250, 2500),
    C = nacer(h, 'Cr', 1150, 2500);
  T.te = 0;
  turnoPropio(h, T, A, h.pl, 0.05);
  assert.ok(G.esc > 0 && !C.esc);
  const vida = G.hp;
  dmgMon(G, 10, A, pstats(A));
  assert.equal(G.hp, vida);
});

test('la Sierpe no recibe daño sumergida', () => {
  const { h, A } = enMapa(SANTUARIO),
    S = nacer(h, 'Si', 1200, 1500);
  S.sub = 1;
  dmgMon(S, 50, A, pstats(A));
  assert.equal(S.hp, S.mh);
  S.sub = 0;
  dmgMon(S, 50, A, pstats(A));
  assert.ok(S.hp < S.mh);
});

test('el resumen de red lleva losas, charcos y arena', () => {
  const { h } = enMapa(CAMARA);
  dejarCharco(h, 500, 500);
  hostTick(0.05);
  const s = snap();
  assert.equal(s.hz.length, 1);
  assert.equal(s.cam[2] > 1000, true);
});
