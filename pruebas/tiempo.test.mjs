import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ajustarEnvio } from '../client/js/datos/ajustar-envio.js';
import { MON } from '../client/js/dominio/mundos/monstruos.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { FURIA, TIEMPO, segundosDeMision } from '../client/js/dominio/mundos/tiempo.js';
import { entrarGuarida } from '../client/js/dominio/partida/crear.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { infoTiempo, pasoTiempo, prisa } from '../client/js/dominio/partida/tiempo.js';
import { vistaReloj } from '../client/js/presentacion/hud/reloj/viewmodel.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const mision = (wm, roles = ['mago'], df = 0) => {
  semilla(5);
  const juego = partida(...roles.map((rl) => jugador(rl, { wm, df })));
  juego.h.mons = [];
  return juego;
};
const pasar = (h, s) => {
  for (let k = 0; k < s / 0.05; k++) {
    h.t += 0.05;
    pasoTiempo(h, h.pl, 0.05);
  }
};
const eventos = (h, k) => (h.sev || []).filter((e) => e[1] === k);
const poner = (h, t, mas) => {
  spawnMon(t);
  return Object.assign(h.mons.at(-1), mas);
};
const subjefes = (h) => h.mons.filter((m) => m.furia === 1);

test('más zonas y más dificultad dan más tiempo', () => {
  assert.equal(segundosDeMision(3, 0), 9 * 60);
  assert.equal(segundosDeMision(5, 0), 11 * 60);
  for (const z of [1, 3, 4, 5]) for (const d of [1, 2, 3]) assert.ok(segundosDeMision(z, d) > segundosDeMision(z, d - 1));
});

test('todas las misiones tienen reloj; la Torre, Enfrentamiento y el Bastión de la Vigilia no', () => {
  WORLDS.forEach((w, i) =>
    w.maps?.forEach((m, k) => {
      const { h } = mision([i, k], ['mago'], 1);
      assert.equal(infoTiempo(h), m.tower || m.pvp || m.vigilia ? 0 : segundosDeMision(m.z, 1), m.n);
      h.t = 5000;
      pasar(h, 5);
      assert.equal(!!h.furia, !m.tower && !m.pvp && !m.vigilia, m.n);
      for (const s of subjefes(h)) assert.ok(MON[s.t].boss, m.n);
    }),
  );
});

test('antes del tiempo no pasa nada; avisa un minuto antes, una sola vez', () => {
  const { h } = mision([0, 0]);
  h.t = h.limite - TIEMPO.aviso - 1;
  pasar(h, 0.5);
  assert.equal(eventos(h, 'fa').length, 0);
  pasar(h, 30);
  assert.equal(eventos(h, 'fa').length, 1);
  assert.equal(h.mons.length + h.aw.length, 0);
  assert.equal(h.furia, null);
});

test('en la furia llegan cada vez más subjefes y meteoritos, sin pasar del máximo', () => {
  const { h } = mision([0, 0]);
  h.t = h.limite;
  pasar(h, 4);
  assert.equal(eventos(h, 'ff').length, 1);
  assert.ok(subjefes(h).length >= 1 && h.aw.some((a) => a.met));
  h.aw = [];
  pasar(h, 10);
  const alPrincipio = h.aw.length;
  pasar(h, 300);
  assert.equal(subjefes(h).length, FURIA.subjefes.maximo);
  h.aw = [];
  pasar(h, 10);
  assert.ok(h.aw.length > alPrincipio * 1.5);
});

test('los subjefes de la furia no dan nada ni abren el paso', () => {
  const { h, P } = mision([0, 0]);
  h.t = h.limite;
  pasar(h, 3);
  const [m] = subjefes(h),
    xp = P.xp;
  killMon(m, P);
  assert.equal(h.gz, 0);
  assert.equal(h.dr.length, 0);
  assert.equal(P.xp, xp);
  assert.equal(P.gold, 0);
});

test('el jefe final se vuelve más rápido y más fuerte; los demás no', () => {
  const { h } = mision([0, 4]);
  const jefe = poner(h, 'J', { fin: 1 }),
    otro = poner(h, 'S'),
    [dano, danoOtro] = [jefe.dmg, otro.dmg];
  assert.equal(prisa(h, jefe), 1);
  h.t = h.limite;
  pasar(h, 1);
  assert.ok(prisa(h, jefe) >= FURIA.jefe.ritmo[0] && jefe.dmg >= dano * FURIA.jefe.dano[0]);
  pasar(h, FURIA.crece + 5);
  assert.equal(prisa(h, jefe), FURIA.jefe.ritmo[1]);
  assert.ok(Math.abs(jefe.dmg - dano * FURIA.jefe.dano[1]) < 1e-6);
  assert.equal(prisa(h, otro), 1);
  assert.equal(otro.dmg, danoOtro);
});

test('al vencer al jefe todo se calma y se quita el reloj', () => {
  const { h, P } = mision([0, 4], ['mago'], 1);
  const jefe = poner(h, 'J', { fin: 1 });
  h.t = h.limite;
  pasar(h, 10);
  killMon(jefe, P);
  pasar(h, 1);
  assert.equal(h.furia, null);
  assert.ok(!h.mons.some((m) => m.furia) && !h.aw.some((a) => a.met));
  assert.equal(snap().tl, 0);
  // La Catacumba es otro mapa: empieza con su propio tiempo.
  entrarGuarida(h);
  assert.equal(infoTiempo(h), Math.round(h.t + segundosDeMision(2, 1)));
});

test('con la furia al máximo, el jefe se sigue viendo en el envío más chico', () => {
  const { h } = mision([0, 4], ['tanque', 'mago', 'soporte', 'sable', 'kael'], 3);
  h.t = h.limite;
  pasar(h, 300);
  for (let k = 0; k < 20; k++) poner(h, 'r');
  const jefe = poner(h, 'J', { fin: 1 });
  assert.ok(ajustarEnvio(snap(), 6000).m.some((m) => m[0] === jefe.id));
});

test('la partida completa aguanta la furia en todos los mapas', () => {
  WORLDS.forEach((w, i) =>
    w.maps?.forEach((m, k) => {
      if (m.tower || m.pvp || m.vigilia) return;
      const { h, P } = mision([i, k]);
      h.t = h.limite;
      for (let n = 0; n < 600; n++) {
        P.hp = 1e6;
        hostTick(0.05);
      }
      assert.ok(subjefes(h).length > 0, m.n);
      assert.ok(
        h.mons.every((x) => Number.isFinite(x.x + x.y + x.hp + x.dmg)),
        m.n,
      );
    }),
  );
});

test('el reloj cuenta hacia atrás, avisa y luego dice cuánto lleva la furia', () => {
  assert.deepEqual(vistaReloj(480, 0), { texto: '8:00', estado: 'bien' });
  assert.deepEqual(vistaReloj(480, 425.5), { texto: '0:55', estado: 'poco' });
  assert.deepEqual(vistaReloj(480, 545.2), { texto: '¡Furia! +1:05', estado: 'furia' });
  assert.equal(vistaReloj(0, 30).texto, '');
});
