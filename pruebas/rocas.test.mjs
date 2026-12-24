import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WW } from '../client/js/dominio/comun/constantes.js';
import { WH, mapOf } from '../client/js/dominio/mundos/mapa.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { alcanzable, tapado, tocaRoca } from '../client/js/dominio/mundos/obstaculos.js';
import { dropAt } from '../client/js/dominio/partida/botin.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { pasoMonstruos } from '../client/js/dominio/partida/monstruos.js';
import { pasoProyectiles } from '../client/js/dominio/partida/proyectiles.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { jugador, partida, semilla } from './ayudas.mjs';

const MAPAS = WORLDS.flatMap((W, w) => (W.maps && !W.soon ? W.maps.map((M, m) => [w, m, M]) : []));

// Pone al héroe pegado a una roca y al monstruo del otro lado.
function detrasDeRoca(tipo, roca, h, P) {
  Object.assign(P, { x: roca.x, y: roca.y + roca.r * 0.97 + 18, hp: 1e6 });
  h.mons = [];
  h.ep = [];
  spawnMon(tipo);
  const m = h.mons[0];
  Object.assign(m, { x: roca.x, y: roca.y - roca.r * 0.97 - m.r - 30, cd: 0, dmg: 10 });
  return m;
}
const libre = (o, ob) =>
  o.x > 200 &&
  o.x < WW - 200 &&
  o.y > 400 &&
  o.y < WH - 400 &&
  !ob.some((q) => q !== o && Math.hypot(q.x - o.x, q.y - o.y) < q.r + o.r + 100);

function mundoAbierto() {
  semilla(21);
  const { h, P } = partida(jugador('tirador'));
  h.gz = 99;
  h.prt = 1e9;
  return { h, P, roca: mapOf(h.mid).find((o) => libre(o, mapOf(h.mid))) };
}

for (const tipo of ['r', 'e', 'b', 'h', 'k', 'f', 'z', 'm', 'w', 'i'])
  test(`un monstruo «${tipo}» detrás de una roca logra hacer daño en pocos segundos`, () => {
    const { h, P, roca } = mundoAbierto();
    const m = detrasDeRoca(tipo, roca, h, P);
    let salto = 0;
    const vida = P.hp;
    let t = 0;
    for (; t < 8 && P.hp === vida; t += 0.05) {
      h.t += 0.05;
      pasoMonstruos(h, [P], 0.05);
      pasoProyectiles(h, [P], 0.05);
      for (const a of h.aw) if ((a.t -= 0.05) <= 0) P.hp--;
      if (m.sal > 0) {
        salto = 1;
        assert.ok(snap().m[0][11] > 0);
      }
      if (P.hp !== vida) break;
    }
    assert.ok(t < 8, 'nunca hizo daño');
    if (['z', 'm', 'w', 'i'].includes(tipo)) assert.equal(salto, 0);
    if (['r', 'e', 'b', 'k', 'f'].includes(tipo)) assert.equal(salto, 1);
  });

test('quien salta cae fuera de las rocas y no repite el salto sin parar', () => {
  const { h, P, roca } = mundoAbierto();
  const m = detrasDeRoca('r', roca, h, P);
  let saltos = 0,
    antes = 0;
  for (let t = 0; t < 10; t += 0.05) {
    h.t += 0.05;
    pasoMonstruos(h, [P], 0.05);
    if (m.sal > 0 && !antes) saltos++;
    antes = m.sal > 0;
  }
  assert.equal(saltos, 1);
  assert.ok(!tocaRoca(m.x, m.y, m.r - 1, h.mid));
  assert.ok(!tapado(m.x, m.y, P.x, P.y, h.mid));
});

test('en todos los mapas, lo que cae sobre una roca queda donde se puede recoger', () => {
  for (const [w, m, M] of MAPAS) {
    semilla(31 + w * 10 + m);
    const { h, P } = partida(jugador('luchador', { wm: [w, m] }));
    h.gz = 99;
    let n = 0;
    for (const roca of mapOf(h.mid)) {
      P.x = roca.x;
      P.y = roca.y + 150;
      h.dr = [];
      for (const t of ['g', 'i', 'c']) dropAt(h, t, 1, roca.x, roca.y, 34);
      for (const d of h.dr) {
        n++;
        assert.ok(!tocaRoca(d.x, d.y, 20, h.mid) && alcanzable(d.x, d.y, h.mid), `${M.n}: ${d.x},${d.y}`);
      }
    }
    assert.ok(n > 0 || !mapOf(h.mid).length);
  }
});

test('el objeto se recorre hacia el lado de quien lo va a recoger', () => {
  const { h, P, roca } = mundoAbierto();
  for (const lado of [-1, 1]) {
    Object.assign(P, { x: roca.x, y: roca.y + lado * (roca.r + 40) });
    for (let i = 0; i < 20; i++) {
      h.dr = [];
      dropAt(h, 'g', 1, roca.x, roca.y, 34);
      assert.ok((h.dr[0].y - roca.y) * lado > 0);
    }
  }
});
