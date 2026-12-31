import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HECHIZO, HECHIZOS, lugarDeHechizo } from '../client/js/dominio/hechizos/catalogo.js';
import { dmgPlayer } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { addPoison, frenar } from '../client/js/dominio/partida/estados-alterados.js';
import { pasoJugador } from '../client/js/dominio/partida/jugadores.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { hechizosDeMision } from '../client/js/dominio/perfil/hechizos.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { iconoHechizo } from '../client/js/presentacion/graficos/hechizos-iconos.js';
import { vistaBarra } from '../client/js/presentacion/hud/barra/viewmodel.js';
import { descripcionHabilidad } from '../client/js/presentacion/hud/descripcion/viewmodel.js';
import { crearHechizosVM } from '../client/js/presentacion/menu/hechizos/viewmodel.js';
import { enemigo, jugador, partida, perdio, semilla } from './ayudas.mjs';

const lleva = (d, f) => ({ hch: [lugarDeHechizo(d), lugarDeHechizo(f)] });
// Una partida ya empezada, sin monstruos. `usar(k)` manda la tecla como lo hace la pantalla.
function mision(...jugadores) {
  semilla(7);
  const p = partida(...jugadores);
  p.h.t = 100;
  p.h.mons = [];
  let seq = 0;
  p.usar = (k, x = p.P.x, y = p.P.y) => {
    p.presencia[0].act = [[++seq, 'h' + k, x, y]];
    pasoJugador(p.h, p.P, 0.001);
  };
  return p;
}
const tienda = (mas) => {
  const p = normProf(mas);
  let guardados = 0;
  return { p, vm: crearHechizosVM({ leer: () => p, guardar: () => guardados++ }), guardados: () => guardados };
};

test('un perfil viejo conserva Destello en D y tiene F cerrado', () => {
  assert.deepEqual(normProf({}).hech, { d: 'destello', f: '', abiertos: [] });
  assert.deepEqual(hechizosDeMision(normProf({})), [0, -1]);
});

test('sin comprar el espacio no se puede llevar otro hechizo, aunque el perfil lo diga', () => {
  assert.deepEqual(normProf({ hech: { d: 'barrera', f: 'curacion' } }).hech, { d: 'destello', f: '', abiertos: [] });
  for (const mal of [null, 5, [], { abiertos: 'df' }, { d: 'toString', f: '__proto__', abiertos: ['d', 'x'] }])
    assert.equal(normProf({ hech: mal }).hech.d, 'destello');
});

for (const [uno, otro] of [
  ['d', 'f'],
  ['f', 'd'],
])
  test(`el primer espacio cuesta 1500 y el otro el doble, empezando por ${uno}`, () => {
    const { p, vm, guardados } = tienda({ gold: 4499 });
    assert.ok(vm.abrir(uno));
    assert.equal(p.gold, 2999);
    assert.equal(vm.abrir(uno), '');
    assert.equal(vm.abrir(otro), '');
    assert.equal(p.gold, 2999);
    assert.equal(vm.estado().espacios.find((e) => e.k === otro).falta, 'Te faltan 1 de oro');
    p.gold = 3000;
    assert.ok(vm.abrir(otro));
    assert.deepEqual([p.gold, guardados()], [0, 2]);
    assert.deepEqual(normProf(p).hech, p.hech);
    assert.notEqual(p.hech.d, p.hech.f);
  });

test('nunca va el mismo hechizo en las dos teclas', () => {
  const { p, vm } = tienda({ gold: 9999 });
  vm.abrir('f');
  assert.match(vm.poner('f', 'destello'), /otra tecla/);
  assert.equal(p.hech.f, 'aplastar');
  assert.equal(vm.poner('d', 'barrera'), '');
  vm.abrir('d');
  vm.poner('f', 'destello');
  assert.deepEqual([p.hech.d, p.hech.f], ['aplastar', 'destello']);
});

test('Aplastar da daño verdadero al más fuerte, y sin nadie cerca no se gasta', () => {
  const { h, P, usar } = mision(jugador('mago', lleva('destello', 'aplastar')));
  usar('f');
  const chico = enemigo(h, P, 50, 0, { hp: 500, mh: 500 }),
    grande = enemigo(h, P, 200),
    lejos = enemigo(h, P, 900, 0, { hp: 2e6, mh: 2e6 });
  usar('f');
  assert.deepEqual([chico, grande, lejos].map(perdio), [0, HECHIZO.aplastar.base + HECHIZO.aplastar.porNivel, 0]);
  usar('f');
  assert.equal(perdio(grande), 360);
  h.t += HECHIZO.aplastar.cd;
  usar('f');
  assert.equal(perdio(grande), 720);
});

test('Aplastar elimina y deja el botín del monstruo', () => {
  const { h, P, usar } = mision(jugador('mago', lleva('destello', 'aplastar')));
  const m = enemigo(h, P, 50, 0, { hp: 100, mh: 100 });
  usar('f');
  assert.deepEqual([m.hp, P.kills], [0, 1]);
});

test('Curación cura al que la usa y al aliado cercano más herido, y los acelera', () => {
  const { h, P, usar } = mision(jugador('mago', lleva('destello', 'curacion')), jugador('tanque'), jugador('sable')),
    [, a, b] = h.pl;
  Object.assign(a, { x: P.x + 50, y: P.y });
  Object.assign(b, { x: P.x + 60, y: P.y });
  P.hp = 100;
  a.hp = pstats(a).maxhp * 0.8;
  b.hp = pstats(b).maxhp * 0.2;
  const antes = [P.hp, a.hp, b.hp],
    paso = pstats(P).ms;
  usar('f');
  const gano = [P, a, b].map((Q, i) => Q.hp - antes[i]);
  assert.ok(gano[0] >= pstats(P).maxhp * 0.24 && gano[2] >= pstats(b).maxhp * 0.24);
  assert.ok(gano[1] < 1);
  assert.ok(Math.abs(pstats(P).ms - paso - 0.25) < 1e-9);
});

test('Extenuación frena y debilita al enemigo que apuntas', () => {
  const { h, P, usar } = mision(jugador('mago', lleva('destello', 'extenuacion'))),
    cerca = enemigo(h, P, 40),
    apuntado = enemigo(h, P, 300);
  usar('f', apuntado.x, apuntado.y);
  assert.ok(apuntado.slow > 3 && !(cerca.debil > 0));
  const golpe = (m) => {
    const hp = (P.hp = pstats(P).maxhp);
    P.sh = 0;
    semilla(3);
    dmgPlayer(P, 100, 'f', 0, 0, 0, { de: m });
    return hp - P.hp;
  };
  const normal = golpe(cerca);
  assert.ok(Math.abs(golpe(apuntado) / normal - 0.6) < 0.03);
});

test('Barrera absorbe y se acaba', () => {
  const { h, P, usar } = mision(jugador('mago', lleva('barrera', 'barrera')));
  // Sin comprar no llegaría así: el anfitrión además quita el repetido.
  assert.deepEqual(P.hech, ['barrera', '']);
  usar('d');
  assert.equal(P.tsh, Math.round(pstats(P).maxhp * 0.3));
  pasoJugador(h, P, 4.1);
  assert.equal(P.tsh, 0);
});

test('Purificación quita lo que trae encima, también congelado', () => {
  const { P, usar } = mision(jugador('mago', lleva('destello', 'purificacion')));
  addPoison(P);
  frenar(P, 5);
  Object.assign(P, { frz: 2, ft: 3, ct: 3 });
  usar('f');
  assert.deepEqual([P.psn, P.ft, P.ct, P.frz], [0, 0, 0, 0]);
  assert.ok(!(P.bf.lag > 0) && pstats(P).ten >= 0.4);
});

test('Fantasmal acelera por encima del tope del equipo y se ve en la barra', () => {
  const { P, usar } = mision(jugador('mago', lleva('fantasmal', '')));
  usar('d');
  assert.ok(pstats(P).ms >= 0.3);
  const barra = (tactil) =>
    vistaBarra({
      G: snap(),
      idx: 0,
      heroe: { x: 0, y: 6000, cds: { q: 0, w: 0, e: 0, r: 0 }, jcd: 0, hech: ['fantasmal', ''], hcd: { fantasmal: 30 } },
      yo: { rl: 'mago', lo: [] },
      recarga: () => 10,
      tactil,
    });
  assert.deepEqual(barra().hechizos, [
    { k: 'd', recarga: 40, texto: 30 },
    { k: 'f', recarga: 0, texto: '' },
  ]);
  for (const t of [false, true]) assert.ok(barra(t).efectos.some((e) => e.id === 'fantasma'));
});

test('caído no puede usar hechizos', () => {
  const { P, usar } = mision(jugador('mago', lleva('barrera', '')));
  P.dead = 1;
  usar('d');
  assert.ok(!(P.tsh > 0));
});

test('en Enfrentamiento, Aplastar no toca héroes y Extenuación sí los debilita', async () => {
  const { pvShadows } = await import('../client/js/dominio/partida/enfrentamiento.js');
  const { h, P, usar } = mision(jugador('mago', lleva('aplastar', 'extenuacion')), jugador('sable')),
    Q = h.pl[1];
  Object.assign(Q, { x: P.x + 80, y: P.y });
  pvShadows(h);
  const vida = Q.hp;
  usar('d');
  assert.equal(Q.hp, vida);
  usar('f', Q.x, Q.y);
  assert.ok(Q.bf.debil > 0 && Q.bf.lag > 0 && !(P.bf.debil > 0));
});

test('cada hechizo tiene su icono y su descripción, y el espacio cerrado dice cómo abrirlo', () => {
  assert.equal(new Set(HECHIZOS.map((h) => iconoHechizo(h.id))).size, HECHIZOS.length);
  for (const h of HECHIZOS) assert.equal(descripcionHabilidad({ heroe: 'mago', k: 'f', hechizo: h.id }).titulo, h.n);
  assert.match(descripcionHabilidad({ heroe: 'mago', k: 'f', hechizo: '' }).texto, /1500/);
});
