import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WW } from '../client/js/dominio/comun/constantes.js';
import { ajustarEnvio } from '../client/js/datos/ajustar-envio.js';
import { CURM, WH, inicioDelMapa, mapOf } from '../client/js/dominio/mundos/mapa.js';
import { METEORITOS } from '../client/js/dominio/mundos/meteoritos.js';
import { tapado } from '../client/js/dominio/mundos/obstaculos.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { mapOpen, proximoMapa, worldOpen } from '../client/js/dominio/mundos/progreso.js';
import { FLANCOS, PERSISTENTE, centroVigilia, flancoDe } from '../client/js/dominio/mundos/vigilia/defensa.js';
import {
  APOYOS,
  HORDA,
  JEFES,
  SUBJEFES,
  TIRADORES,
  crearBolsa,
  mezclarPorMundo,
} from '../client/js/dominio/mundos/vigilia/reserva.js';
import { FRANCO } from '../client/js/dominio/mundos/francotiradores.js';
import { FRANCOS } from '../client/js/dominio/mundos/vigilia/defensa.js';
import { esFranco, hayFrancos } from '../client/js/dominio/partida/francotirador.js';
import { dmgMon, killMon } from '../client/js/dominio/partida/dano.js';
import { dejarFijo } from '../client/js/dominio/partida/grupos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { golpearEstructura } from '../client/js/dominio/partida/vigilia/estructuras.js';
import { leerVigilia } from '../client/js/dominio/partida/vigilia/leer.js';
import { premiarRoca } from '../client/js/dominio/partida/vigilia/premios.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { cobrarMision } from '../client/js/dominio/perfil/recompensas.js';
import { avisoVigilia, tareaVigilia, vistaDefensa } from '../client/js/presentacion/hud/vigilia/viewmodel.js';
import { relojDeOleada } from '../client/js/presentacion/hud/reloj/viewmodel.js';
import { crearMapasVM } from '../client/js/presentacion/menu/mapas/viewmodel.js';
import { vistaResumen } from '../client/js/presentacion/resumen/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const DT = 0.05,
  MUNDO = WORLDS.findIndex((w) => w.id === 'vigilia'),
  MAPAS = WORLDS[MUNDO].maps;
function mision(mapa, roles = ['tanque', 'mago'], n = 7, df = 0) {
  semilla(n);
  return partida(...roles.map((rl) => jugador(rl, { wm: [MUNDO, mapa], df })));
}
// Nadie muere mientras se prueba otra cosa.
const pasar = (h, segundos, cada = () => {}) => {
  for (let t = 0; t < segundos && h.st === 'play'; t += DT) {
    for (const P of h.pl) Object.assign(P, { hp: 1e6, dead: 0 });
    cada();
    hostTick(DT);
  }
};
const eventos = (h, k) => (h.sev || []).filter((e) => e[1] === k);
// Un punto a `d` px de `m` sin rocas en medio: las rocas cambian en cada partida. Nada si `m` va saltando una.
const aLaVista = (h, m, d) => {
  for (let a = 0; a < 2 * Math.PI; a += 0.1) {
    const p = { x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d };
    if (p.x > 40 && p.x < WW - 40 && p.y > 40 && p.y < WH - 40 && !tapado(m.x, m.y, p.x, p.y, h.mid)) return p;
  }
};
const firme = (h) => {
  for (const e of h.vg.E) e.hp = e.mh;
};
// Juega el mapa entero derrotando rápido a todos, y junta lo que apareció.
function completar(mapa, n = 3) {
  const { h } = mision(mapa, ['tanque', 'mago'], n),
    visto = {
      jefes: new Set(),
      subjefes: new Set(),
      meteoritos: new Set(),
      guardianes: new Set(),
      jefesJuntos: 0,
      meteoritosJuntos: 0,
    },
    edad = new Map();
  pasar(h, 1500, () => {
    firme(h);
    for (const M of h.vg.mets) visto.meteoritos.add(M.tipo);
    visto.meteoritosJuntos = Math.max(visto.meteoritosJuntos, h.vg.mets.length);
    const grandes = h.mons.filter((m) => m.ola && MON[m.t].boss);
    visto.jefesJuntos = Math.max(visto.jefesJuntos, grandes.length);
    for (const m of grandes) (JEFES.includes(m.t) ? visto.jefes : visto.subjefes).add(m.t);
    for (const m of h.mons) if (MON[m.t].guardian) visto.guardianes.add(m.t);
    for (const m of [...h.mons]) {
      edad.set(m, (edad.get(m) || 0) + DT);
      if (edad.get(m) > (MON[m.t].boss || MON[m.t].meteo ? 12 : 3) && m.hp > 0) killMon(m, h.pl[0]);
    }
    if (h.ex) h.pl.forEach((P) => Object.assign(P, { x: h.ex.x, y: h.ex.y + 130 }));
  });
  return { h, visto };
}

test('está abierto para un perfil nuevo, con sus tres mapas, y no pide otros mundos', () => {
  const p = normProf({});
  assert.ok(worldOpen(p, MUNDO));
  MAPAS.forEach((_, m) => assert.ok(mapOpen(p, MUNDO, m)));
  const vm = crearMapasVM({
    leer: () => p,
    leerSala: () => ({ yo: { wm: [MUNDO, 0], df: 0 }, miId: 'a', listos: [] }),
    cambiar() {},
  });
  assert.ok(vm.estado().mundos.find((w) => w.i === MUNDO).sePuede);
  assert.deepEqual(
    vm.estado().mapas.map((m) => [m.n, !!m.abierto]),
    MAPAS.map((m) => [m.n, true]),
  );
});

test('normProf guarda el progreso de los 3 mapas sin tocar los perfiles que ya existen', () => {
  const viejo = { gold: 321, wp: { ceniza: [2, 1, 0, -1, -1], vacio: [0, 0, 0, 0, 0] } },
    p = normProf(structuredClone(viejo));
  assert.deepEqual(p.wp.vigilia, [-1, -1, -1]);
  assert.deepEqual(p.wp.ceniza, viejo.wp.ceniza);
  assert.deepEqual(p.wp.vacio, viejo.wp.vacio);
  assert.equal(p.gold, 321);
  assert.deepEqual(normProf({ wp: { vigilia: [3, -1, 1] } }).wp.vigilia, [3, -1, 1]);
});

test('5, 7 y 8 oleadas; campamento y torres con vida propia y sin rocas encima', () => {
  assert.deepEqual(
    MAPAS.map((m) => m.vigilia.oleadas.length),
    [5, 7, 8],
  );
  MAPAS.forEach((mapa, m) => {
    const { h } = mision(m);
    assert.ok(h.vg.E[0].campamento);
    assert.equal(h.vg.E.length, 1 + mapa.vigilia.torres.length);
    assert.ok(h.vg.E.length >= 5);
    for (const e of h.vg.E) {
      assert.ok(e.hp > 0 && e.hp === e.mh);
      assert.ok(e.x > 0 && e.x < 2400 && e.y > 0 && e.y < WH);
      assert.ok(mapOf(h.mid).every((o) => Math.hypot(o.x - e.x, o.y - e.y) > o.r + e.r));
    }
    for (const P of h.pl) assert.deepEqual({ x: P.x, y: P.y }, inicioDelMapa());
    assert.ok(!hayFrancos(h) && !h.meteo && !h.pk.length);
  });
  assert.deepEqual(MAPAS[1].vigilia.flancos, ['norte', 'este', 'oeste']);
});

test('la reserva tiene a todos los jefes y subjefes de los mundos, sin olvidar ninguno', () => {
  const finales = new Set(['D']),
    subjefes = new Set(['S']);
  for (const w of WORLDS)
    for (const m of w.maps || []) {
      if (m.boss) finales.add(m.bt || 'J');
      if (m.arena) subjefes.add(m.arena.jefe || 'S');
      for (const t of [m.sub || []].flat()) subjefes.add(t);
    }
  assert.deepEqual([...JEFES].sort(), [...finales].sort());
  for (const t of subjefes) assert.ok(SUBJEFES.includes(t), t);
  assert.ok(SUBJEFES.every((t) => MON[t].boss && !MON[t].guardian && !JEFES.includes(t)));
});

test('la bolsa saca a todos antes de repetir y empieza con uno de cada mundo', () => {
  for (let n = 1; n < 20; n++) {
    semilla(n);
    const sacar = crearBolsa(SUBJEFES),
      ronda = SUBJEFES.map(() => sacar());
    assert.equal(new Set(ronda).size, SUBJEFES.length);
    const mundos = new Set(SUBJEFES.map((t) => MON[t].mundo || t)).size;
    assert.equal(
      new Set(
        mezclarPorMundo(SUBJEFES)
          .slice(0, mundos)
          .map((t) => MON[t].mundo || t),
      ).size,
      mundos,
    );
  }
});

test('Bastión del Cataclismo alcanza para todos: cada subjefe, cada jefe y los 6 tipos de meteorito', () => {
  const suma = (k) => MAPAS[2].vigilia.oleadas.reduce((a, o) => a + o[k], 0);
  assert.ok(suma('subjefes') >= SUBJEFES.length);
  assert.ok(suma('jefes') >= JEFES.length);
  assert.ok(suma('meteoritos') >= METEORITOS.length);
  for (const n of [3, 11]) {
    const { h, visto } = completar(2, n);
    assert.equal(h.win, 1);
    assert.deepEqual(
      [...visto.meteoritos].sort(),
      METEORITOS.map((_, i) => i),
    );
    assert.deepEqual([...visto.guardianes].sort(), METEORITOS.map((T) => T.guardian).sort());
    assert.deepEqual([...visto.jefes].sort(), [...JEFES].sort());
    assert.deepEqual([...visto.subjefes].sort(), [...SUBJEFES].sort());
    assert.ok(visto.jefesJuntos >= 3, 'jefes a la vez');
    assert.ok(visto.meteoritosJuntos >= 2, 'meteoritos a la vez');
  }
});

test('Muralla del Cruce mezcla subjefes de varios mundos, con jefes y meteoritos a la vez al final', () => {
  const { h, visto } = completar(1);
  assert.equal(h.win, 1);
  assert.ok(new Set([...visto.subjefes].map((t) => MON[t].mundo || t)).size >= 5);
  assert.ok(visto.jefes.size >= 1);
  assert.ok(visto.meteoritosJuntos >= 2);
});

test('Perímetro del Campamento se gana al completar las 5 oleadas y los meteoritos caen de uno en uno', () => {
  const { h, visto } = completar(0);
  assert.equal(h.st, 'over');
  assert.equal(h.win, 1);
  assert.equal(h.vg.ola, 5);
  assert.equal(visto.meteoritosJuntos, 1);
  assert.ok(h.pl[0].gold >= MAPAS[0].oro[0]);
});

test('sobrevivir el tiempo de la oleada basta para pasar a la siguiente', () => {
  const { h } = mision(0);
  pasar(h, CURM.vigilia.primero + 1, () => firme(h));
  assert.equal(h.vg.ola, 1);
  assert.ok(h.mons.some((m) => m.asedia));
  pasar(h, CURM.vigilia.oleadas[0].dura + CURM.vigilia.descanso + 1, () => firme(h));
  assert.equal(h.vg.ola, 2);
});

test('si el campamento llega a 0 se pierde en ese mismo paso, aunque los héroes sigan en pie', () => {
  const { h } = mision(1);
  pasar(h, 1);
  golpearEstructura(h, h.vg.E[0], 1e9);
  hostTick(DT);
  assert.equal(h.st, 'over');
  assert.equal(h.win, 0);
  assert.ok(h.pl.every((P) => !P.dead));
});

test('que caigan todas las torres no termina la partida', () => {
  const { h } = mision(0);
  for (const e of h.vg.E.slice(1)) golpearEstructura(h, e, 1e9);
  pasar(h, 2);
  assert.equal(h.st, 'play');
  assert.equal(eventos(h, 'kd').length, 4);
});

// Deja caer el primero en un mapa vacío y lo devuelve cuando la roca ya está en pie.
function conRoca(mapa = 0, n = 5) {
  const P = mision(mapa, ['luchador'], n),
    { h } = P;
  h.vg.porCaer = 1;
  h.vg.t = 1e9; // la oleada no empieza: lo que salga es de la roca
  pasar(h, 6);
  const M = h.vg.mets[0];
  assert.equal(M.fase, 'roca');
  return { ...P, M };
}
test('el meteorito persistente llama enemigos sin parar y se detiene al romperlo', () => {
  const { h, M } = conRoca(),
    deRoca = () => h.mons.filter((m) => m.sinBotin && m.hp > 0);
  let salidas = 0;
  const limpiar = () => {
    for (const m of deRoca()) {
      salidas++;
      killMon(m, null);
    }
  };
  for (let k = 0; k < 6; k++) {
    const antes = salidas;
    pasar(h, PERSISTENTE.cada + 0.5, limpiar);
    assert.ok(salidas > antes, `grupo ${k + 1}`);
  }
  assert.ok(M.m.hp > 0);
  limpiar();
  dmgMon(M.m, 1e9, h.pl[0], { crit: 0 });
  pasar(h, 0.2);
  assert.equal(h.vg.mets.length, 0);
  assert.equal(eventos(h, 'kr').length, 1);
  salidas = 0;
  pasar(h, PERSISTENTE.cada * 3, limpiar);
  assert.equal(salidas, 0);
});

test('sin limpiar, los suyos tienen un tope: no llenan el mapa', () => {
  const { h } = conRoca();
  pasar(h, 90, () => firme(h));
  assert.ok(h.mons.filter((m) => m.sinBotin).length <= PERSISTENTE.vivos);
});

test('cada tipo invoca a su enemigo especial, y cae lejos del campamento y en un flanco del mapa', () => {
  METEORITOS.forEach((T, tipo) =>
    MAPAS.forEach((_, mapa) => {
      const { h } = mision(mapa, ['luchador'], 20 + tipo);
      h.vg.bolsas.meteorito = () => tipo;
      h.vg.porCaer = 1;
      h.vg.t = 1e9;
      pasar(h, 6);
      const M = h.vg.mets[0],
        c = centroVigilia();
      assert.equal(M.m.t, T.roca);
      assert.ok(h.mons.some((m) => m.t === T.guardian && m.asedia));
      assert.ok(Math.hypot(M.x - c.x, M.y - c.y) > 500);
      assert.ok(CURM.vigilia.flancos.includes(flancoDe(M.x, M.y)));
      assert.equal(eventos(h, 'ki').length, 1);
    }),
  );
});

test('romper la roca da una pasiva para cada quien, un objeto, o reparación y oro', () => {
  const { h, P } = mision(0),
    M = { tipo: 0, x: 1200, y: 1200 };
  assert.equal(premiarRoca(h, M, 0), 0);
  assert.equal(h.dr.filter((d) => d.t === '?').length, 2);
  assert.equal(premiarRoca(h, M, 0.5), 1);
  assert.equal(h.dr.filter((d) => d.t === 'i').length, 1);
  const torre = h.vg.E[1],
    oro = P.gold;
  torre.hp = torre.mh * 0.5;
  assert.equal(premiarRoca(h, M, 0.99), 2);
  assert.ok(torre.hp > torre.mh * 0.6 && P.gold > oro);
});

test('un héroe repara la torre dañada si nadie la golpea, y levanta la que cayó', () => {
  const { h, presencia } = mision(0, ['luchador']),
    torre = h.vg.E[1];
  h.vg.t = 1e9;
  Object.assign(presencia[0], { x: torre.x + 60, y: torre.y + 60 });
  Object.assign(h.pl[0], { x: torre.x + 60, y: torre.y + 60 });
  golpearEstructura(h, torre, torre.mh);
  const danada = torre.hp;
  assert.ok(danada < torre.mh);
  pasar(h, 1);
  assert.equal(torre.hp, danada); // la acaban de golpear
  pasar(h, 5);
  assert.ok(torre.hp > danada);
  golpearEstructura(h, torre, 1e9);
  assert.equal(torre.hp, 0);
  pasar(h, 14);
  assert.ok(torre.hp > 0);
  assert.equal(eventos(h, 'ka').length, 1);
});

test('los enemigos golpean las estructuras y las torres les disparan', () => {
  const { h } = mision(0, ['luchador']);
  pasar(h, 45);
  assert.ok(h.vg.E.some((e) => e.hp < e.mh));
  assert.ok(eventos(h, 'kt').length > 0);
  assert.ok(h.mons.some((m) => m.asedia && m.hp < m.mh) || h.pl[0].xp > 0 || h.pl[0].lvl > 1);
});

test('los jefes de oleada no suman logros ni materiales de su jefe', () => {
  const { h, P } = mision(2);
  for (const t of JEFES) {
    const m = { id: h.id++, t, x: 1200, y: 1000, hp: 1, mh: 10, r: 40, oleada: 1, ola: 1 };
    h.mons.push(m);
    killMon(m, P);
  }
  assert.deepEqual(P.mat, [0, 0, 0, 0]);
  assert.ok(!P.bk && !h.ex);
});

test('en el modo salen todos los enemigos del juego, menos los que son parte de otro mapa', () => {
  // El obelisco, la sierpe y la fisura son piezas de la Torre, los ríos y la Grieta.
  // El doble y el cáliz los llaman la Sombra y el Señor de la Sangre, que aquí sí salen.
  // Los jefes mayores solo están tras los portales.
  const deOtroMapa = ['O', 'Si', 'Vg', ...Object.keys(MON).filter((t) => MON[t].mayor)],
    losLlaman = { Cl: 'So', Xz: 'XS' },
    salen = new Set([...JEFES, ...SUBJEFES, ...HORDA, ...APOYOS, ...TIRADORES]);
  for (const t of MAPAS.flatMap((m) => m.mon.flat())) salen.add(t);
  for (const M of METEORITOS) for (const t of [M.roca, M.guardian, ...M.crias]) salen.add(t);
  for (const t of Object.keys(MON)) if (MON[t].sorpresa) salen.add(t); // salen aparte: lo revisa la prueba siguiente
  for (const [t, quien] of Object.entries(losLlaman)) if (salen.has(quien)) salen.add(t);
  assert.deepEqual(
    Object.keys(MON).filter((t) => !salen.has(t)),
    Object.keys(MON).filter((t) => deOtroMapa.includes(t)),
  );
});

test('desde Difícil, las bombas y los gusanos salen durante la oleada y no en el descanso', () => {
  for (const df of [0, 1]) {
    const { h } = mision(0);
    h.df = df;
    const vistos = new Set();
    pasar(h, 120, () => {
      firme(h);
      if (h.vg.fase === 'descanso') assert.ok(!(h.sev || []).some((e) => e[1][0] === 'n' && e[0] > (h.visto || 0)));
      h.visto = h.sid;
      for (const m of h.mons) if (MON[m.t].sorpresa) vistos.add(m.t);
    });
    assert.deepEqual([...vistos].sort(), df ? ['Bo', 'Gu'] : []);
  }
});

test('en el último mapa de verdad aparecen la horda, los tiradores y las construcciones, todos', () => {
  const { h } = mision(2, ['tanque', 'mago'], 11),
    vistos = new Set(),
    edad = new Map();
  pasar(h, 900, () => {
    firme(h);
    for (const m of [...h.mons]) {
      vistos.add(m.t);
      edad.set(m, (edad.get(m) || 0) + DT);
      if (edad.get(m) > 3 && m.hp > 0) killMon(m, h.pl[0]);
    }
  });
  const faltan = [...HORDA, ...APOYOS, ...TIRADORES, ...MAPAS[2].mon.flat()].filter((t) => !vistos.has(t));
  assert.deepEqual(faltan, []);
});

test('la colmena y el ataúd hacen lo suyo aquí, y las construcciones no frenan la oleada', () => {
  const { h } = mision(0);
  pasar(h, 16, () => firme(h));
  h.mons = [];
  Object.assign(h.vg, { cola: [], horda: [], grandes: [], porCaer: 0 });
  Object.assign(dejarFijo(h, 'Pc', 1200, 900), { apoyo: 1, suelta: 1 });
  pasar(h, 1.5);
  assert.ok(
    h.mons.some((m) => m.t === 'z'),
    'la colmena suelta zumbadores',
  );
  assert.equal(h.vg.fase, 'descanso');
  dejarFijo(h, 'Xc', h.pl[0].x + 60, h.pl[0].y);
  pasar(h, 2);
  assert.ok(
    h.mons.some((m) => m.t === 'Xv'),
    'del ataúd salen vampiros',
  );
});

test('los francotiradores llegan con las oleadas y se apuestan en su flanco, lejos de las torres', () => {
  MAPAS.forEach((mapa, i) => {
    const { h } = mision(i, ['tanque', 'mago'], 5),
      c = centroVigilia(),
      vistos = new Map();
    let juntos = 0;
    pasar(h, 170, () => {
      firme(h);
      const L = h.mons.filter((m) => esFranco(m) && m.hp > 0);
      juntos = Math.max(juntos, L.length);
      for (const m of L) vistos.set(m.id, m);
    });
    assert.ok(vistos.size >= 2, mapa.n);
    assert.ok(juntos <= CURM.vigilia.francosJuntos);
    for (const m of vistos.values()) {
      assert.ok(mapa.vigilia.flancos?.includes(m.sitio) ?? true);
      assert.equal(flancoDe(m.puesto.x, m.puesto.y), m.sitio);
      assert.ok(Math.hypot(m.puesto.x - c.x, m.puesto.y - c.y) >= FRANCOS.puesto[0] - 1);
      for (const e of h.vg.E.slice(1)) assert.ok(Math.hypot(m.puesto.x - e.x, m.puesto.y - e.y) >= FRANCOS.torre);
    }
  });
});

test('sin héroes a la vista le disparan a la base, y un héroe cerca les roba la mira', () => {
  const { h, presencia } = mision(0),
    mover = (P, i, x, y) => {
      Object.assign(P, { x, y, hp: 1e6, dead: 0 });
      Object.assign(presencia[i], { x, y });
    };
  pasar(h, 75, () => firme(h));
  const m = h.mons.find(esFranco);
  assert.ok(m, 'ya llegó uno');
  h.mons = [m];
  h.vg.cola = [];
  const lejos = () => {
    h.mons = h.mons.filter((q) => q === m);
    h.pl.forEach((P, i) => mover(P, i, 60, m.y > WH / 2 ? 80 : WH - 80));
  };
  Object.assign(m, { x: m.puesto.x, y: m.puesto.y });
  firme(h);
  for (let t = 0; t < 14; t += DT) {
    lejos();
    h.vg.t = 30;
    h.vg.francos = 0;
    m.hp = m.mh;
    hostTick(DT);
    if (m.presa?.campamento != null && m.estado === 'AIM') assert.ok(snap().fr.every((f) => f[5] === -1));
  }
  assert.ok(m.presa.campamento != null, 'le apunta a una estructura');
  assert.ok(
    h.vg.E.some((e) => e.hp < e.mh),
    'y le da',
  );
  assert.ok(Math.hypot(m.x - m.puesto.x, m.y - m.puesto.y) < FRANCO.alcance);
  for (let t = 0; t < 14 && !h.pl.includes(m.presa); t += DT) {
    const p = aLaVista(h, m, 300);
    if (p) mover(h.pl[0], 0, p.x, p.y);
    h.vg.t = 30;
    m.hp = m.mh;
    hostTick(DT);
  }
  assert.equal(m.presa, h.pl[0]);
  assert.ok(!m.caza, 'no lo persigue: se queda en su flanco');
});

test('la bala del francotirador siempre le da a la torre, esté a la distancia que esté', () => {
  const { h } = mision(0);
  pasar(h, 75, () => firme(h));
  const m = h.mons.find(esFranco),
    torre = h.vg.E.find((e) => !e.campamento);
  for (let d = 400; d < 460; d += 3) {
    h.mons = [m];
    h.ep = [];
    h.vg.cola = [];
    firme(h);
    const { x, y } = aLaVista(h, torre, d);
    Object.assign(m, { x, y, presa: torre, ta: Math.atan2(torre.y - y, torre.x - x), estado: 'AIM', et: 99, hp: m.mh });
    h.pl.forEach((P) => Object.assign(P, { x: 60, y: 80 }));
    for (let t = 0; t < 0.6; t += DT) {
      h.vg.t = 30;
      h.vg.francos = 0;
      hostTick(DT);
    }
    assert.ok(torre.hp < torre.mh, `a ${d} px`);
  }
});

test('por la red viaja completo y corto, también con 5 pilotos en el último mapa', () => {
  const { h } = mision(2, ['tanque', 'mago', 'soporte', 'sable', 'kael'], 9);
  let mayor = 0;
  pasar(h, 300, () => {
    firme(h);
    if (h.vg.mets.length) mayor = Math.max(mayor, JSON.stringify(snap().vg).length);
  });
  assert.ok(mayor > 0 && mayor < 260, `${mayor} bytes`);
  const g = JSON.parse(JSON.stringify(ajustarEnvio(snap(), 3300))),
    V = leerVigilia(g.vg);
  assert.equal(V.ola, h.vg.ola);
  assert.equal(V.estructuras.length, h.vg.E.length);
  assert.deepEqual(
    V.meteoritos.map((m) => m.tipo),
    h.vg.mets.map((M) => M.tipo),
  );
  mision(0);
  partida(jugador('mago'));
  assert.equal(snap().vg, null);
});

test('el aviso del meteorito dice su tipo y el flanco, como se pidió', () => {
  const { M, h } = conRoca(),
    V = leerVigilia(snap().vg),
    { registro } = avisoVigilia('ki', M.tipo, FLANCOS.indexOf(M.flanco), V);
  assert.equal(
    `[${registro.titulo}] ${registro.texto}`,
    `[${METEORITOS[M.tipo].n}] ¡Impacto en el flanco ${M.flanco}! Destrúyelo o seguirá invocando enemigos.`,
  );
  const dos = { ...V, meteoritos: [...V.meteoritos, ...V.meteoritos] };
  assert.match(avisoVigilia('ki', 0, 0, dos).toast, /2 meteoritos/);
  assert.equal(h.vg.mets.length, 1);
});

test('HUD: anuncia la oleada que sigue, cuenta el tiempo y marca lo que está bajo ataque', () => {
  const { h } = mision(1);
  pasar(h, 2);
  let V = leerVigilia(snap().vg);
  assert.match(tareaVigilia(V), /^Oleada 1 de 7 por el (norte|este|oeste) · 1 meteorito y 1 francotirador$/);
  assert.deepEqual(relojDeOleada(V), { texto: `0:${String(V.segundos).padStart(2, '0')}`, estado: 'poco' });
  golpearEstructura(h, h.vg.E[2], h.vg.E[2].mh);
  golpearEstructura(h, h.vg.E[3], 1e9);
  V = leerVigilia(snap().vg);
  const d = vistaDefensa(V);
  assert.equal(d.estructuras[0].sigla, 'Campamento');
  assert.equal(d.estructuras[2].estado, 'atacada');
  assert.equal(d.estructuras[3].estado, 'caida');
  assert.match(avisoVigilia('kt', 2, 0, V).registro.texto, /Bajo ataque/);
  assert.match(avisoVigilia('ko', 7, 13, V).toast, /1 jefe, 3 subjefes/);
});

test('al ganar se guarda el mapa, propone el siguiente y el resumen habla de oleadas', () => {
  const { h } = completar(0),
    g = { ...snap(), nm: ['Ana', 'Leo'] },
    p = normProf({}),
    cobro = cobrarMision(p, {
      g,
      st: g.pl[0],
      resultado: 'Victoria',
      heroe: 'tanque',
      gastados: [0, 0, 0, 0],
      ahora: 1,
      fecha: '',
    });
  assert.deepEqual(p.wp.vigilia, [0, -1, -1]);
  assert.equal(cobro.abierto, '');
  assert.equal(p.tot.best, normProf({}).tot.best);
  assert.deepEqual(proximoMapa(p, MUNDO, 0), [MUNDO, 1]);
  assert.match(vistaResumen({ g, yo: 0, resultado: 'Victoria', cobro, zonas: 3 }).texto, /llegaron a la oleada 5 de 5/);
  assert.equal(h.win, 1);
});
