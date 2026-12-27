import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { WH, ZN } from '../client/js/dominio/mundos/mapa.js';
import { killMon } from '../client/js/dominio/partida/dano.js';
import { RUMBOS, rumboDe } from '../client/js/dominio/partida/rumbo.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { textoObjetivo } from '../client/js/presentacion/hud/barra/objetivo.js';
import { SABE_TODO, aprender, leerSabe, vistaAyuda } from '../client/js/presentacion/tutorial/ayuda-viewmodel.js';
import { jugador, partida } from './ayudas.mjs';

const mision = (w = 0, m = 0, cuantos = 1) => {
  const s = Array.from({ length: cuantos }, () => ({ ...jugador('luchador'), wm: [w, m] }));
  const r = partida(...s);
  r.h.t = 7;
  return r;
};

test('la flecha lleva de los grupos al subjefe, luego al jefe y al final a la nave', () => {
  const { h, P } = mision(0, 4),
    vistos = [];
  for (let n = 0; n < 200 && !h.ex; n++) {
    const r = rumboDe(h);
    assert.ok(r, 'siempre hay a dónde ir');
    const zona = `${h.gz}:${r.id}`;
    if (vistos.at(-1) !== zona) vistos.push(zona);
    Object.assign(P, { x: r.x, y: r.y + 40, hp: 1e6 });
    const grupo = h.pk.find((p) => !p.s && p.x === r.x && p.y === r.y);
    if (grupo && r.id === 'explorar') grupo.s = 1;
    else if (grupo) {
      grupo.s = 1;
      h.mons.push({
        t: grupo.boss ? 'J' : 'S',
        x: r.x,
        y: r.y,
        hp: 1,
        mh: 1,
        zb: grupo.sub ? grupo.z : null,
        fin: grupo.boss ? 1 : 0,
      });
    } else
      killMon(
        h.mons.find((m) => m.hp > 0 && (m.fin || m.zb === h.gz)),
        P,
      );
  }
  const zonas = Array.from({ length: ZN }, (_, z) => [`${z}:explorar`, z < ZN - 1 ? `${z}:subjefe` : `${z}:jefe`]).flat();
  assert.deepEqual(vistos, zonas);
  assert.equal(rumboDe(h).id, 'nave');
});

test('la flecha va al grupo más cercano sin encontrar', () => {
  const { h, P } = mision();
  const [a, b] = h.pk.filter((p) => p.z === 0 && !p.sub);
  Object.assign(P, { x: a.x, y: a.y });
  assert.deepEqual(rumboDe(h), { id: 'explorar', x: a.x, y: a.y });
  Object.assign(P, { x: b.x, y: b.y });
  assert.deepEqual(rumboDe(h), { id: 'explorar', x: b.x, y: b.y });
});

test('en cada mapa hay flecha al empezar, menos donde los enemigos ya están encima', () => {
  WORLDS.forEach((W, w) =>
    (W.soon ? [] : W.maps).forEach((M, m) => {
      mision(w, m);
      for (let i = 0; i < 3; i++) hostTick(0.05);
      const g = snap(),
        quieto = M.arena || M.pvp || M.tower;
      assert.equal(!!g.rb, !quieto, `${W.n} · ${M.n}`);
      if (g.rb) assert.ok(RUMBOS[g.rb[0]] && g.rb[1] >= 0 && g.rb[2] >= 0 && g.rb[2] <= WH, `${W.n} · ${M.n}`);
    }),
  );
});

test('en la Torre la flecha lleva al piso siguiente cuando se supera el reto', () => {
  const { h } = mision(
    WORLDS.findIndex((W) => W.maps?.[0]?.tower),
    0,
  );
  h.tw.z = 0;
  assert.equal(rumboDe(h), null);
  Object.assign(h, { gz: 1, tw: { z: -1 } });
  assert.equal(rumboDe(h).id, 'subir');
});

test('el objetivo dice que hay que seguir la flecha y derrotar al jefe', () => {
  const { h } = mision(0, 4);
  assert.match(textoObjetivo(snap(), 0, 6000), /sigue la flecha · \d\/\d grupos y sale el subjefe/);
  h.gz = ZN - 1;
  assert.match(textoObjetivo(snap(), 0, 300), /sigue la flecha · \d\/\d grupos y sale el Jefe/);
  for (const p of h.pk) p.s = p.boss ? 0 : 1;
  assert.match(textoObjetivo(snap(), 0, 300), /Sigue la flecha y derrota al Jefe/);
});

test('en los mapas sin Jefe propio también dice que hay que derrotar al del final', () => {
  const { h } = mision(0, 0);
  h.gz = ZN - 1;
  assert.match(textoObjetivo(snap(), 0, 300), /sigue la flecha .* sale el jefe del mapa/);
  for (const p of h.pk) p.s = p.boss ? 0 : 1;
  assert.match(textoObjetivo(snap(), 0, 300), /Sigue la flecha y derrota al jefe del mapa: Acechador alfa/);
});

test('la ayuda explica la flecha hasta que el jugador encuentra varios grupos', () => {
  const ver = (sabe, hayFlecha = true) =>
    vistaAyuda({ sabe, abierta: false, teclado: false, nivel: 1, rangos: [1, 0, 0, 0], segundos: 60, hayFlecha });
  const sabe = leerSabe({ sabe: { mover: 1, atacar: 1, usar: 1, subir: 4 } });
  assert.equal(ver(sabe).foco, 'avanzar');
  assert.match(ver(sabe).texto, /Jefe/);
  assert.equal(ver(sabe, false).chico, true);
  const ya = aprender(sabe, { recorrido: 0, ataco: false, uso: false, avanzo: true, subidas: 0 });
  assert.deepEqual(ya, SABE_TODO);
  assert.equal(ver(ya).chico, true);
});
