import assert from 'node:assert/strict';
import { test } from 'node:test';
import { energiaMaxima } from '../client/js/dominio/heroes/energia.js';
import { sueloLibre } from '../client/js/dominio/mundos/escondites.js';
import { WH, ZH, ZN } from '../client/js/dominio/mundos/mapa.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { PLANTAS, PLANTA_ENERGIA, PLANTA_VIDA, TIPOS_DE_PLANTA, TOMAR_PLANTA } from '../client/js/dominio/mundos/plantas.js';
import { entrarGuarida } from '../client/js/dominio/partida/crear.js';
import { crearEntrenamiento } from '../client/js/dominio/partida/entrenamiento.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { leerJugador } from '../client/js/dominio/partida/leer-resumen.js';
import { necesitaPlanta, pasoPlantas, plantasDe, ponerPlantas } from '../client/js/dominio/partida/plantas.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const mision = (roles, wm = [0, 0]) => {
  semilla(5);
  return partida(...roles.map((rl) => jugador(rl, { wm })));
};
const de = (h, tipo) => h.plantas.filter((l) => l.tipo === tipo);
const arrimar = (h, P = h.pl[0], tipo = 'energia') => Object.assign(P, { x: de(h, tipo)[0].x + 20, y: de(h, tipo)[0].y });
const pasar = (h, segundos) => {
  for (let t = 0; t < segundos; t += 0.05)
    pasoPlantas(
      h,
      h.pl.filter((P) => !P.dead),
      0.05,
    );
};
const pvp = [WORLDS.findIndex((w) => w.maps?.some((m) => m.pvp)), 0];

for (const [w, W] of WORLDS.entries())
  for (const [m, mapa] of (W.maps || []).entries())
    test(`${mapa.n}: sus plantas quedan donde se puede llegar`, () => {
      for (let s = 1; s <= 8; s++) {
        semilla(s);
        const { h } = partida(jugador('mago', { wm: [w, m] }));
        h.mid = `plantas${s}`;
        ponerPlantas(h);
        for (const l of h.plantas) assert.ok(sueloLibre(l, 30, h.mid), `${l.x}, ${l.y}`);
        for (const [i, l] of h.plantas.entries())
          for (const o of h.plantas.slice(0, i))
            assert.ok(Math.hypot(l.x - o.x, l.y - o.y) > TOMAR_PLANTA.cerca, 'no se enciman');
        for (const tipo of TIPOS_DE_PLANTA) {
          const suyas = de(h, tipo);
          if (mapa.arena || mapa.vigilia) assert.equal(suyas.length, PLANTAS[tipo].enAbierto);
          else
            assert.deepEqual(
              suyas.map((l) => Math.floor((WH - l.y) / ZH)),
              Array.from({ length: ZN }, (_, z) => z),
              'una en cada zona',
            );
        }
      }
    });

test('se toma quedándose junto a ella y recarga a todo el equipo', () => {
  const { h } = mision(['mago', 'tirador', 'tanque']);
  h.pl.forEach((P) => (P.en = 0));
  h.pl[2].dead = 1;
  arrimar(h);
  pasar(h, 1);
  assert.equal(h.pl[0].en, 0, 'todavía no');
  pasar(h, 0.7);
  for (const P of h.pl.slice(0, 2)) assert.equal(P.en, energiaMaxima(P) * PLANTA_ENERGIA.energia);
  assert.equal(h.pl[2].en, 0, 'el caído no recibe');
  assert.deepEqual(
    h.sev.filter((e) => e[1] === 'le').map((e) => e[4]),
    [0],
  );
});

test('si te alejas, el avance se pierde', () => {
  const { h, P } = mision(['mago']);
  P.en = 0;
  arrimar(h);
  pasar(h, 1);
  P.x += TOMAR_PLANTA.cerca + 30;
  pasar(h, 1.2);
  assert.equal(h.plantas[0].p, 0);
  assert.equal(P.en, 0);
});

test('después de tomarla vuelve a crecer', () => {
  const { h, P } = mision(['mago']);
  P.en = 0;
  arrimar(h);
  pasar(h, 1.6);
  P.en = 0;
  pasar(h, PLANTA_ENERGIA.brota - 5);
  assert.equal(P.en, 0);
  assert.equal(plantasDe(snap())[0].lista, false);
  pasar(h, 8);
  assert.ok(P.en > 0);
});

test('con la energía llena no se gasta, y basta con que le falte a un compañero', () => {
  const { h } = mision(['mago', 'soporte']);
  arrimar(h);
  pasar(h, 3);
  assert.equal(h.plantas[0].brota, 0);
  assert.ok(!snap().pl.some((st) => necesitaPlanta(leerJugador(st), 'energia')));
  h.pl[1].en = 0;
  assert.ok(snap().pl.some((st) => necesitaPlanta(leerJugador(st), 'energia')));
  pasar(h, 1.6);
  assert.ok(h.pl[1].en > 0);
});

test('a quien no usa energía le da vida', () => {
  const { h, P } = mision(['kael']);
  const { maxhp } = pstats(P);
  P.hp = maxhp * 0.5;
  arrimar(h);
  pasar(h, 1.6);
  assert.ok(Math.abs(P.hp - maxhp * (0.5 + PLANTA_ENERGIA.vida)) < 1);
});

const herir = (h, parte = 0.2) => h.pl.forEach((P) => (P.hp = pstats(P).maxhp * parte));
const vidaDe = (P) => P.hp / pstats(P).maxhp;
const casi = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} no es ${b}`);

test('la planta de vida se toma igual, sin golpearla, y cura más a quien la toma', () => {
  const { h } = mision(['mago', 'tirador', 'tanque']);
  herir(h);
  h.pl[2].dead = 1;
  arrimar(h, h.pl[0], 'vida');
  pasar(h, 1);
  casi(vidaDe(h.pl[0]), 0.2);
  pasar(h, 0.7);
  casi(vidaDe(h.pl[0]), 0.2 + PLANTA_VIDA.vidaQuien);
  casi(vidaDe(h.pl[1]), 0.2 + PLANTA_VIDA.vida);
  casi(vidaDe(h.pl[2]), 0.2);
  assert.deepEqual(
    h.sev.filter((e) => e[1] === 'le').map((e) => [e[4], TIPOS_DE_PLANTA[e[5]]]),
    [[0, 'vida']],
  );
  assert.equal(plantasDe(snap()).find((l) => l.tipo === 'vida').lista, false);
  herir(h);
  pasar(h, PLANTA_VIDA.brota - 5);
  casi(vidaDe(h.pl[0]), 0.2);
  pasar(h, 8);
  casi(vidaDe(h.pl[0]), 0.2 + PLANTA_VIDA.vidaQuien);
});

test('la de vida no se gasta si nadie está herido, aunque falte energía', () => {
  const { h, P } = mision(['mago']);
  P.en = 0;
  arrimar(h, P, 'vida');
  pasar(h, 3);
  assert.equal(de(h, 'vida')[0].brota, 0);
  assert.ok(!snap().pl.some((st) => necesitaPlanta(leerJugador(st), 'vida')));
  herir(h);
  assert.ok(snap().pl.some((st) => necesitaPlanta(leerJugador(st), 'vida')));
});

test('en Enfrentamiento la de vida solo cura a quien la toma', () => {
  const { h } = mision(['mago', 'tirador'], pvp);
  herir(h);
  arrimar(h, h.pl[1], 'vida');
  h.pl[0].x = h.pl[1].x + 900;
  pasar(h, 1.6);
  casi(vidaDe(h.pl[0]), 0.2);
  casi(vidaDe(h.pl[1]), 0.2 + PLANTA_VIDA.vidaQuien);
});

test('ninguna planta es un monstruo: no hay nada que golpear', () => {
  const { h } = mision(['mago']);
  assert.ok(!MON.P);
  assert.ok(h.mons.every((m) => MON[m.t]));
});

test('en Enfrentamiento solo recarga a quien la toma', () => {
  const { h } = mision(['mago', 'tirador'], pvp);
  h.pl.forEach((P) => (P.en = 0));
  arrimar(h, h.pl[1]);
  h.pl[0].x = h.pl[1].x + 900;
  pasar(h, 1.6);
  assert.equal(h.pl[0].en, 0);
  assert.ok(h.pl[1].en > 0);
});

test('funciona en el paso de la partida y viaja con poco peso', () => {
  const { h, presencia } = mision(['mago'], [1, 0]);
  h.mons = [];
  h.pk = [];
  h.pl[0].en = 0;
  const l = h.plantas[0];
  Object.assign(presencia[0], { x: l.x, y: l.y });
  for (let k = 0; k < 34; k++) hostTick(0.05);
  const pe = JSON.parse(JSON.stringify(snap())).pe;
  assert.equal(pe[0][2], -1);
  assert.ok(pe.length <= 4, 'solo las de la zona abierta y la siguiente');
  assert.ok(JSON.stringify(pe).length < 80);
  assert.deepEqual(plantasDe({}), [], 'una partida de una versión anterior no la trae');
});

test('la Catacumba tiene las suyas y la práctica ninguna', () => {
  const { h } = mision(['mago']);
  entrarGuarida(h);
  for (const tipo of TIPOS_DE_PLANTA) assert.equal(de(h, tipo).length, 2);
  for (const l of h.plantas) assert.ok(l.y < WH);
  assert.equal(crearEntrenamiento({ peer: 'p0', s: jugador('mago') }).plantas.length, 0);
});
