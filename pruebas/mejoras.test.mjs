import assert from 'node:assert/strict';
import test from 'node:test';
import { MEJORA, UPG, UPK } from '../client/js/dominio/objetos/cofres.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { pasoBotin } from '../client/js/dominio/partida/recoger.js';
import { jugador, partida } from './ayudas.mjs';

const CAMPO = { c: 'crit', h: 'maxhp', s: 'maxsh', a: 'ar', m: 'mr' };

test('Cada mejora del suelo suma lo que dice MEJORA, y su letrero dice lo mismo', () => {
  assert.deepEqual(MEJORA, { c: 0.02, h: 30, s: 20, a: 5, m: 5 });
  for (const t of UPK) {
    const { h, P } = partida(jugador('tirador')),
      antes = pstats(P),
      vida = P.hp,
      escudo = P.sh;
    h.dr = [{ id: 1, t, x: P.x, y: P.y, life: 30 }];
    pasoBotin(h, [P], 0.01);
    assert.equal(h.dr.length, 0);
    const suma = pstats(P)[CAMPO[t]] - antes[CAMPO[t]];
    assert.ok(Math.abs(suma - MEJORA[t]) < 1e-9, `${t}: ${suma}`);
    assert.equal(P.hp - vida, t === 'h' ? MEJORA.h : 0);
    assert.equal(P.sh - escudo, t === 's' ? MEJORA.s : 0);
    assert.equal(parseInt(UPG[t][0].slice(1)), t === 'c' ? MEJORA.c * 100 : MEJORA[t]);
  }
});
