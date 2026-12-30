import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KITS } from '../client/js/dominio/heroes/kits/index.js';
import { mapOf } from '../client/js/dominio/mundos/mapa.js';
import { dmgPlayer, heal } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { addFire, addPoison, frenar } from '../client/js/dominio/partida/estados-alterados.js';
import { preparar } from '../client/js/dominio/partida/habilidades/lanzar.js';
import { hostTick } from '../client/js/dominio/partida/simulacion.js';
import { enemigo, jugador, partida, perdio, siempre } from './ayudas.mjs';

const PASO = 0.05;
function escena(...roles) {
  siempre(0.99); // sin críticos ni botín
  const p = partida(...roles.map((rl) => jugador(rl)));
  Object.assign(p.h, { mons: [], ch: [], conFrancos: p.h.mid, t: 1, gz: 5 });
  mapOf(p.h.mid).length = 0; // sin rocas
  p.h.pl.forEach((P, i) => {
    Object.assign(P, { x: 1200 + i * 40, y: 2000, lvl: 10, rk: [1, 1, 1, 1] });
    P.hp = pstats(P).maxhp;
    Object.assign(p.presencia[i], { x: P.x, y: P.y, a: 0 });
  });
  const correr = (s) => {
    for (let t = 0; t < s - 1e-9; t += PASO) hostTick(PASO);
  };
  // Lanza como lo haría la partida y deja pasar su anticipación.
  const lanza = (P, k, dx = 300, dy = 0) => {
    preparar(P, k, P.x + dx, P.y + dy);
    correr(P.lances.at(-1).t + PASO);
  };
  return { ...p, correr, lanza, mover: (i, x, y) => Object.assign(p.presencia[i], { x, y }) };
}
const eventos = (h, k) => (h.sev || []).filter((e) => e[1] === k);

test('ninguna habilidad hace efecto antes de terminar su anticipación', () => {
  for (const [rl, kit] of Object.entries(KITS))
    for (const k of 'qwer') {
      const { h, P, correr } = escena(rl),
        m = enemigo(h, P, 60);
      preparar(P, k, m.x, m.y);
      correr(0.1);
      assert.equal(perdio(m), 0, rl + k);
      assert.equal(P.lances.length, 1, rl + k);
      correr(kit[k].prep + 0.5);
      assert.equal(P.lances.length, 0, rl + k);
    }
});
test('si cae durante la anticipación, la habilidad no sale', () => {
  const { h, P, correr } = escena('luchador', 'soporte'),
    m = enemigo(h, P, 60);
  preparar(P, 'r', m.x, m.y);
  P.dead = 1;
  correr(0.6);
  assert.equal(perdio(m), 0);
});

// ——— Brannor ———
test('Brannor: el giro pega alrededor y deja sangrando; el estandarte sube el daño y la tenacidad de los de adentro', () => {
  const { h, P, lanza, correr } = escena('luchador', 'tirador'),
    atras = enemigo(h, P, -80);
  lanza(P, 'q');
  correr(0.5);
  const golpe = perdio(atras);
  assert.ok(golpe > 0 && atras.sg > 0);
  correr(1);
  assert.ok(perdio(atras) > golpe);
  lanza(P, 'w');
  const [, Q] = h.pl;
  assert.ok(P.bf.est > 0 && Q.bf.est > 0);
  assert.equal(pstats(Q).ten, 0.4);
  h.pl[1].x = 100;
});
test('Brannor: la embestida aturde donde cae y la R alcanza en cruz, no en diagonal', () => {
  const { h, P, lanza } = escena('luchador'),
    lejos = enemigo(h, P, 390),
    abajo = enemigo(h, P, 0, 390),
    diagonal = enemigo(h, P, 280, 280);
  lanza(P, 'r');
  assert.ok(perdio(lejos) > 0 && perdio(abajo) > 0 && lejos.stun > 0);
  assert.equal(perdio(diagonal), 0);
  const m = enemigo(h, P, 0, -260);
  preparar(P, 'e', P.x, P.y - 260);
  assert.ok(P.lances[0].t > 0.3); // espera a que termine el salto
});

// ——— Kael ———
test('Kael: el corte solo pega de frente y el herido recibe más daño de todos', () => {
  const { h, P, lanza } = escena('kael', 'tirador'),
    frente = enemigo(h, P, 100),
    atras = enemigo(h, P, -100);
  lanza(P, 'q');
  assert.ok(perdio(frente) > 0 && frente.her > 0 && frente.sg > 0);
  assert.equal(perdio(atras), 0);
});
test('Kael: el velo convierte la mitad del golpe en escudo y el pacto pega más con poca vida', () => {
  const { h, P, lanza } = escena('kael');
  lanza(P, 'w');
  const antes = P.hp;
  dmgPlayer(P, 100, 't', 0);
  assert.equal(P.tsh, Math.round((antes - P.hp) / 2));
  const pacto = (vida) => {
    const e = escena('kael'),
      m = enemigo(e.h, e.P, 150);
    e.P.hp = pstats(e.P).maxhp * vida;
    e.lanza(e.P, 'r');
    return [perdio(m), e.P.hp / pstats(e.P).maxhp];
  };
  const [lleno] = pacto(1),
    [herido, vida] = pacto(0.2);
  assert.ok(herido > lleno * 1.5);
  assert.ok(vida > 0.2);
});
test('Kael: el salto degollador siempre es crítico', () => {
  const { h, P, lanza } = escena('kael'),
    m = enemigo(h, P, 200);
  lanza(P, 'e', 200);
  const ap = pstats(P),
    [parte, fijo, nivel] = KITS.kael.e.dmg;
  assert.equal(perdio(m), Math.round((ap.atk * parte + fijo + nivel * 10) * 1.75));
});

// ——— Égida ———
test('Égida: el embate empuja en cono y a los jefes no los mueve', () => {
  const { h, P, lanza } = escena('tanque'),
    m = enemigo(h, P, 100),
    jefe = enemigo(h, P, 90, 60, { t: 'J', cd: 99, spc: 99 }),
    x = jefe.x;
  lanza(P, 'q');
  assert.ok(m.x > P.x + 200);
  assert.ok(Math.abs(jefe.x - x) < 30 && perdio(jefe) > 0);
});
test('Égida: el bastión devuelve los proyectiles de frente, no los de atrás', () => {
  const { h, P, lanza, correr } = escena('tanque'),
    m = enemigo(h, P, 220),
    bala = (dx) => h.ep.push({ x: P.x + dx, y: P.y, vx: -Math.sign(dx) * 260, vy: 0, t: 3, dmg: 50, el: 0, de: m });
  lanza(P, 'w');
  P.tsh = 0;
  bala(120);
  correr(1.2);
  assert.ok(perdio(m) > 0);
  assert.equal(pstats(P).maxhp, P.hp);
  bala(-60);
  correr(0.4);
  assert.ok(P.hp < pstats(P).maxhp);
});
test('Égida: la marcha evita la lentitud y el domo absorbe el daño de los de adentro hasta romperse', () => {
  const { h, P, lanza, correr } = escena('tanque', 'mago');
  lanza(P, 'e');
  frenar(P, 3);
  assert.ok(!(P.bf.lag > 0));
  lanza(P, 'r');
  const Q = h.pl[1],
    antes = Q.hp;
  dmgPlayer(Q, 200, 't', 0);
  assert.equal(Q.hp, antes);
  dmgPlayer(Q, 1e5, 't', 0);
  assert.equal(eventos(h, 'z0r!').length, 1);
  assert.ok(Q.dead);
  correr(0.1);
  assert.equal(h.zonas.length, 0);
});

// ——— Gorrak ———
test('Gorrak: la grieta quiebra la armadura y el que venga detrás hace más daño físico', () => {
  const { h, P, lanza } = escena('gorrak'),
    m = enemigo(h, P, 300),
    alLado = enemigo(h, P, 200, 90);
  lanza(P, 'q');
  assert.ok(perdio(m) > 0 && m.rota > 0);
  assert.equal(perdio(alLado), 0);
});
test('Gorrak: la corteza bloquea un golpe fuerte y se rompe; los rasguños no la gastan', () => {
  const { h, P, lanza } = escena('gorrak'),
    m = enemigo(h, P, 80);
  lanza(P, 'w');
  dmgPlayer(P, 5, 't', 0);
  assert.ok(P.bf.cort > 0);
  const [vida, escudo] = [P.hp, P.sh];
  dmgPlayer(P, 400, 't', 0);
  assert.deepEqual([P.hp, P.sh], [vida, escudo]);
  assert.ok(!(P.bf.cort > 0) && perdio(m) > 0);
  dmgPlayer(P, 400, 't', 0);
  assert.ok(P.hp + P.sh < vida + escudo);
});
test('Gorrak: el temblor atrae y la avalancha cae en tres ondas, una tras otra', () => {
  const { h, P, lanza, correr } = escena('gorrak'),
    m = enemigo(h, P, 0, 200);
  lanza(P, 'e');
  assert.ok(m.y - P.y < 90 && m.slow > 0);
  const lejos = enemigo(h, P, 600),
    cerca = enemigo(h, P, 40);
  lanza(P, 'r');
  assert.equal(h.aw.length, 3);
  correr(0.3);
  assert.ok(perdio(cerca) > 0 && !perdio(lejos));
  correr(0.9);
  assert.ok(perdio(lejos) > 0);
});

// ——— Lumen ———
test('Lumen: la lanza cura al aliado que cruza y daña al enemigo', () => {
  const { h, P, lanza } = escena('soporte', 'tanque', 'mago'),
    [, Q, R] = h.pl,
    m = enemigo(h, P, 400);
  R.y += 300;
  Q.hp = R.hp = 100;
  const p = [Q, R].map((o) => o.hp);
  preparar(P, 'q', P.x + 300, P.y);
  P.lances[0].t = 0;
  h.pl[2].x = 100;
  lanza(P, 'q');
  assert.ok(Q.hp > p[0] + 100 && perdio(m) > 0);
});
test('Lumen: con el vínculo, la mitad de una curación también llega al otro', () => {
  const { h, P, lanza } = escena('soporte', 'tanque'),
    Q = h.pl[1];
  lanza(P, 'w', 40);
  assert.ok(P.bf.vinc > 0 && Q.bf.vinc > 0);
  P.hp = Q.hp = 100;
  heal(Q, 80);
  assert.deepEqual([P.hp, Q.hp], [140, 180]);
});
test('Lumen: el rocío limpia y protege, y la R levanta a los caídos', () => {
  const { h, P, lanza } = escena('soporte', 'tanque'),
    Q = h.pl[1];
  addPoison(Q);
  addFire(Q);
  lanza(P, 'e', 40);
  assert.ok(!(Q.psn > 0) && !(Q.ft > 0));
  addFire(Q);
  assert.ok(!(Q.ft > 0));
  assert.ok(pstats(Q).ms > 0.19);
  Object.assign(Q, { dead: 1, hp: 0, dx: Q.x + 500, dy: Q.y });
  const m = enemigo(h, P, 620);
  lanza(P, 'r');
  assert.equal(Q.dead, 0);
  assert.ok(perdio(m) > 0); // el pulso también sale del revivido
});

// ——— Tempo ———
test('Tempo: la aguja repite el daño a 1.5 s, también cerca del marcado', () => {
  const { h, P, lanza, correr } = escena('tempo'),
    m = enemigo(h, P, 300),
    pegado = enemigo(h, P, 300, 80);
  lanza(P, 'q');
  const uno = perdio(m);
  assert.ok(uno > 0 && !perdio(pegado));
  correr(1.3);
  assert.equal(perdio(m), uno);
  correr(0.3);
  assert.equal(perdio(m), uno * 2);
  assert.ok(perdio(pegado) > 0);
});
test('Tempo: la burbuja congela los proyectiles y al cerrarse los borra', () => {
  const { h, P, lanza, correr } = escena('tempo');
  h.pl[0].hp = 500;
  lanza(P, 'w', 0);
  const p = { x: P.x + 100, y: P.y, vx: -260, vy: 0, t: 3, dmg: 50, el: 0 };
  h.ep.push(p);
  correr(2);
  assert.equal(p.x, P.x + 100);
  assert.ok(P.hp > 500);
  correr(1.2);
  assert.equal(h.ep.length, 0);
});
test('Tempo: acelerar devuelve segundos al equipo y la R deja casi quietos a los enemigos, no al escuadrón', () => {
  const { h, P, lanza, correr } = escena('tempo', 'mago'),
    Q = h.pl[1];
  P.cd = { q: 1, e: 1 };
  Q.cd = { r: 1 };
  lanza(P, 'e');
  assert.deepEqual([P.cd.q, P.cd.e, Q.cd.r], [-1, 1, -1]);
  assert.ok(Q.bf.war > 0);
  assert.equal(eventos(h, 'zc')[0][4], 0b11);
  const anda = (conR) => {
    const e = escena('tempo'),
      m = enemigo(e.h, e.P, 260, 0, { sp: 60 });
    if (conR) e.lanza(e.P, 'r', 260);
    const x = m.x;
    e.correr(1);
    return x - m.x;
  };
  assert.ok(Math.abs(anda(true) / anda(false) - 0.2) < 0.03);
  correr(0.1);
});

// ——— Rhea ———
test('Rhea: el tiro crece con cada enemigo cruzado y el paso lateral potencia un solo básico', () => {
  const { h, P, presencia, lanza, correr } = escena('tirador'),
    [a, b] = [enemigo(h, P, 150), enemigo(h, P, 300)];
  lanza(P, 'q');
  assert.ok(Math.abs(perdio(b) / perdio(a) - 1.2) < 0.02);
  lanza(P, 'e');
  const golpe = (seq) => {
    const antes = perdio(a);
    presencia[0].act = [[seq, 'b', a.x, a.y]];
    correr(PASO);
    correr(1.5);
    return perdio(a) - antes;
  };
  const [uno, dos] = [golpe(P.seq + 1), golpe(P.seq + 1)];
  assert.ok(Math.abs(uno / dos - 2.2) < 0.05, `${uno} ${dos}`);
});
test('Rhea: la trampa espera a que la pisen, atrapa a los cercanos y solo caben dos', () => {
  const { h, P, lanza, correr } = escena('tirador');
  lanza(P, 'w', 300);
  correr(1);
  const m = enemigo(h, P, 310),
    cerca = enemigo(h, P, 390);
  correr(0.1);
  assert.ok(m.stun > 1.5 && cerca.stun > 1.5 && perdio(m) > 0);
  assert.equal(h.zonas.length, 0);
  for (const x of [-100, -250, -400]) lanza(P, 'w', x);
  assert.equal(h.zonas.length, 2);
});
test('Rhea: los tres haces caen con retardo y en el centro pegan los tres', () => {
  const { h, P, lanza, correr } = escena('tirador'),
    m = enemigo(h, P, 500);
  lanza(P, 'r', 500);
  assert.equal(perdio(m), 0);
  correr(0.5);
  const uno = perdio(m);
  assert.ok(uno > 0);
  correr(0.9);
  assert.equal(perdio(m), uno * 3);
});

// ——— Sable ———
test('Sable: la salva pega tres veces de cerca y la ejecución más a quien le queda menos vida', () => {
  const { h, P, lanza } = escena('sable'),
    cerca = enemigo(h, P, 50),
    [sano, herido] = [enemigo(h, P, 700, 0), enemigo(h, P, 700, 5)];
  lanza(P, 'q');
  const s = pstats(P),
    una = s.atk + 30 + 60;
  assert.ok(perdio(cerca) > una * 2.9);
  assert.equal(perdio(sano), 0);
  herido.hp = herido.mh * 0.1;
  const antes = herido.hp;
  lanza(P, 'r');
  assert.ok((antes - herido.hp) / perdio(sano) > 1.8);
});
test('Sable: en el humo los enemigos fallan y los proyectiles se desvían', () => {
  const { h, P, lanza, correr } = escena('sable'),
    m = enemigo(h, P, 60, 0, { dmg: 50 });
  siempre(0.5);
  lanza(P, 'w', 20);
  assert.ok(m.cg > 0 && perdio(m) > 0);
  const vida = P.hp;
  dmgPlayer(P, 100, 'f', 0, 0, 0, { de: m });
  assert.equal(P.hp, vida);
  const p = { x: P.x + 20, y: P.y - 100, vx: 0, vy: 100, t: 3, dmg: 5, el: 0 };
  h.ep.push(p);
  correr(0.1);
  assert.ok(Math.abs(p.vx) > 50);
});
test('Sable: el señuelo queda donde estaba y los comunes van por él', () => {
  const { h, P, lanza, correr, mover } = escena('sable'),
    m = enemigo(h, P, 200, 0, { dmg: 50 }),
    x = P.x;
  lanza(P, 'e');
  mover(0, x - 300, P.y);
  correr(0.1);
  assert.ok(m.tp.senuelo && m.tp.x === x);
  const vida = P.hp;
  m.x = x + 10;
  correr(1.5);
  assert.ok(P.hp >= vida);
  correr(2);
  assert.ok(m.tp.dead || !(m.taunt > 0));
});

// ——— Pira ———
test('Pira: el cometa deja brasas y el muro corta los disparos', () => {
  const { h, P, lanza, correr } = escena('mago'),
    m = enemigo(h, P, 400);
  lanza(P, 'q', 400);
  m.burn = 0;
  const golpe = perdio(m);
  assert.ok(golpe > 0);
  correr(0.6);
  assert.ok(perdio(m) > golpe * 1.05);
  lanza(P, 'w', 150);
  const p = { x: P.x + 300, y: P.y, vx: -260, vy: 0, t: 3, dmg: 50, el: 0 };
  h.ep.push(p);
  correr(1);
  assert.ok(p.t <= 0);
});
test('Pira: el camino del impulso arde y los meteoros caen en anillos hacia afuera', () => {
  const { h, P, lanza, correr } = escena('mago'),
    enCamino = enemigo(h, P, 120),
    fuera = enemigo(h, P, 120, 120);
  lanza(P, 'e', 260);
  correr(0.6);
  assert.ok(perdio(enCamino) > 0);
  assert.equal(perdio(fuera), 0);
  h.mons = [];
  const [centro, medio, borde] = [0, 190, 310].map((dy) => enemigo(h, P, 500, -dy));
  const golpeados = () => [centro, medio, borde].map((m) => perdio(m) > 0);
  lanza(P, 'r', 500);
  correr(0.3);
  assert.deepEqual(golpeados(), [true, false, false]);
  correr(0.35);
  assert.deepEqual(golpeados(), [true, true, false]);
  correr(0.4);
  assert.deepEqual(golpeados(), [true, true, true]);
});

// ——— Voltra ———
test('Voltra: la descarga salta por cercanía y pierde fuerza', () => {
  const { h, P, lanza } = escena('voltra'),
    fila = [200, 400, 600, 1200].map((x) => enemigo(h, P, x));
  lanza(P, 'q', 200);
  const [a, b, c, d] = fila.map(perdio);
  assert.ok(a > b && b > c && c > 0);
  assert.equal(d, 0);
});
test('Voltra: la jaula solo castiga a quien cruza el borde', () => {
  const { h, P, lanza, correr } = escena('voltra'),
    dentro = enemigo(h, P, 300),
    fuera = enemigo(h, P, 500);
  lanza(P, 'w', 300);
  correr(0.3);
  assert.deepEqual([perdio(dentro), perdio(fuera)], [0, 0]);
  fuera.x = P.x + 400;
  correr(0.1);
  assert.ok(perdio(fuera) > 0 && fuera.stun > 0);
  assert.equal(perdio(dentro), 0);
});
test('Voltra: el clon estalla al final y la tormenta vuelve una y otra vez al jefe', () => {
  const { h, P, lanza, correr } = escena('voltra'),
    m = enemigo(h, P, 60);
  lanza(P, 'e', 380);
  assert.equal(perdio(m), 0);
  correr(2);
  assert.ok(perdio(m) > 0);
  h.mons = [];
  const jefe = enemigo(h, P, 300, 0, { t: 'J', cd: 99, spc: 99 }),
    comunes = [1, 2, 3].map((n) => enemigo(h, P, 300, n * 60));
  lanza(P, 'r', 300);
  assert.ok(perdio(jefe) > perdio(comunes[0]) * 2);
  assert.ok(comunes.every((q) => perdio(q) > 0));
});
