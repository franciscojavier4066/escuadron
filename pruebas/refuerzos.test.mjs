import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cdOf } from '../client/js/dominio/heroes/habilidades.js';
import { energiaMaxima } from '../client/js/dominio/heroes/energia.js';
import { dmgMon, dmgPlayer, heal, killMon } from '../client/js/dominio/partida/dano.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { setDK, setDOTF } from '../client/js/dominio/partida/estado.js';
import { descargar, frenar } from '../client/js/dominio/partida/estados-alterados.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
import { basico } from '../client/js/dominio/partida/habilidades/basico.js';
import { crearLance } from '../client/js/dominio/partida/habilidades/lance.js';
import { frenoDeRobo } from '../client/js/dominio/partida/carmesi/robo.js';
import { pasoJugador } from '../client/js/dominio/partida/jugadores.js';
import { FUERZA, SVP } from '../client/js/dominio/partida/pasivas-catalogo.js';
import { REFUERZO } from '../client/js/dominio/partida/refuerzos/catalogo.js';
import { alcanceTotal, alertaDeCazador, rapidezDeBasico } from '../client/js/dominio/partida/refuerzos/visibles.js';
import { snap } from '../client/js/dominio/partida/resumen.js';
import { empujar } from '../client/js/dominio/partida/terreno/empujar.js';
import { crearEstructuras, pasoEstructuras } from '../client/js/dominio/partida/vigilia/estructuras.js';
import { WORLDS } from '../client/js/dominio/mundos/mundos.js';
import { ICONOS_REFUERZO, ORDEN_REFUERZOS } from '../client/js/presentacion/graficos/refuerzos-iconos.js';
import { enemigo, jugador, partida, perdio, siempre } from './ayudas.mjs';

const N = (id) => SVP.findIndex((s) => s.id === id);
// Partida sin golpes críticos con esa pasiva en ese nivel (0: sin ella) y sin más enemigos que los de la prueba.
function con(id, nivel, rl = 'mago', mas = {}) {
  siempre(0.99);
  const j = partida(jugador(rl, { pas: nivel ? [[N(id), nivel]] : [], ...mas }));
  j.h.mons = [];
  return j;
}
const casi = (a, b, texto) => assert.ok(Math.abs(a - b) <= Math.max(1.5, Math.abs(b) * 0.02), `${texto || ''} ${a} ≈ ${b}`);
const pegar = ({ h, P }, m) => {
  h.t += 2;
  basico(P, m.x, m.y);
};

test('cada pasiva nueva tiene su icono, en el orden del catálogo', () => {
  assert.deepEqual(
    ORDEN_REFUERZOS,
    SVP.slice(12).map((s) => s.id),
  );
  assert.equal(new Set(ICONOS_REFUERZO).size, 14);
  for (const icono of ICONOS_REFUERZO) assert.match(icono, /M\d \d/);
});

test('Eco de Impacto: solo el 4.º básico golpea alrededor', () => {
  for (const nivel of [0, 1, 3]) {
    const j = con('eco', nivel),
      m = enemigo(j.h, j.P, 200),
      detras = enemigo(j.h, j.P, 200, 60);
    for (let k = 0; k < 3; k++) pegar(j, m);
    assert.equal(perdio(detras), 0);
    pegar(j, m);
    assert.equal(perdio(detras) > 0, nivel > 0);
    if (nivel) casi(perdio(detras), pstats(j.P).atk * REFUERZO.eco.dano * FUERZA[nivel]);
  }
});

test('Filo Ejecutor: más daño solo por debajo de 35 % de vida', () => {
  const dano = (nivel, vida) => {
    const j = con('filo', nivel),
      m = enemigo(j.h, j.P, 100);
    m.hp = m.mh * vida;
    const antes = m.hp;
    setDK('b');
    dmgMon(m, 1000, j.P, { ...pstats(j.P), crit: 0, ls: 0 });
    return antes - m.hp;
  };
  assert.equal(dano(3, 0.36), dano(0, 0.36));
  casi((dano(1, 0.34) / dano(0, 0.34)) * 100, 112);
  casi((dano(3, 0.34) / dano(0, 0.34)) * 100, 100 * (1 + 0.12 * 1.28));
});

test('Cadencia Ágil: menos espera entre básicos y proyectiles más rápidos', () => {
  const espera = (nivel) => cdOf(con('cadencia', nivel).P, 'b'),
    [cero, uno, tres] = [0, 1, 3].map(espera);
  assert.ok(uno < cero && tres < uno);
  con('cadencia', 2);
  assert.ok(rapidezDeBasico(snap().eo[0]) > 1);
  assert.equal(alcanceTotal(snap().eo[0]), 1);
});

test('Rebote Elemental: salta a uno cercano desde un básico o una habilidad de un solo blanco', () => {
  const j = con('rebote', 2),
    m = enemigo(j.h, j.P, 200),
    otro = enemigo(j.h, j.P, 200, 120),
    lejos = enemigo(j.h, j.P, 200, 400);
  pegar(j, m);
  casi(perdio(otro), pstats(j.P).atk * REFUERZO.rebote.dano * FUERZA[2]);
  assert.equal(perdio(lejos), 0);
  const antes = perdio(otro),
    lance = () => crearLance({ P: j.P, k: 'q', a: 0, x: m.x, y: m.y });
  lance().danar([m]);
  assert.equal(perdio(otro), antes, 'no salta otra vez enseguida');
  j.h.t += 1;
  lance().danar([m]);
  assert.ok(perdio(otro) > antes);
  j.h.t += 1;
  const conUno = perdio(otro);
  lance().danar([m, lejos]);
  assert.equal(perdio(otro), conUno, 'con varios blancos no salta');
});

test('Piel de Espinas: refleja y frena el robo de vida', () => {
  for (const nivel of [0, 1, 3]) {
    const j = con('piel', nivel),
      m = enemigo(j.h, j.P, 40);
    j.P.hp = pstats(j.P).maxhp;
    const vida = j.P.hp;
    dmgPlayer(j.P, 200, 'f', 0, 0, 0, { de: m });
    casi(perdio(m), (vida - j.P.hp) * REFUERZO.piel.refleja * FUERZA[nivel]);
    casi(frenoDeRobo(j.P) * 100, REFUERZO.piel.freno * FUERZA[nivel] * 100);
  }
});

test('Sello Aislante: menos daño residual y menos descarga, pero igual daño de golpes', () => {
  const medir = (nivel) => {
    const j = con('aislante', nivel),
      vida = (j.P.hp = pstats(j.P).maxhp);
    setDOTF(1);
    dmgPlayer(j.P, 100, 't', 0);
    setDOTF(0);
    const residual = vida - j.P.hp;
    dmgPlayer(j.P, 100, 't', 0, 0, 0, { de: enemigo(j.h, j.P, 40) });
    j.P.en = energiaMaxima(j.P);
    descargar(j.P, 0.5);
    return { residual, golpe: vida - residual - j.P.hp, energia: 1 - j.P.en / energiaMaxima(j.P) };
  };
  const [cero, uno, tres] = [0, 1, 3].map(medir);
  assert.deepEqual([cero.residual, uno.residual, tres.residual], [100, 80, 74]);
  assert.deepEqual([uno.golpe, tres.golpe], [cero.golpe, cero.golpe]);
  casi(uno.energia * 100, 40);
});

test('Coraza de Reserva: un escudo al bajar de 30 % y luego espera', () => {
  const j = con('reserva', 1),
    { P, h } = j,
    { maxhp } = pstats(P);
  P.hp = maxhp * 0.5;
  dmgPlayer(P, maxhp * 0.1, 't', 0);
  assert.equal(P.tsh, 0);
  dmgPlayer(P, maxhp * 0.15, 't', 0);
  casi(P.tsh, maxhp * REFUERZO.reserva.escudo);
  P.tsh = 0;
  dmgPlayer(P, 1, 't', 0);
  assert.equal(P.tsh, 0);
  h.t += REFUERZO.reserva.cada + 1;
  dmgPlayer(P, 1, 't', 0);
  assert.ok(P.tsh > 0);
});

test('Paso Firme: dura menos la lentitud y empuja menos', () => {
  const medir = (nivel) => {
    const { h, P } = con('firme', nivel);
    frenar(P, 2);
    empujar(h, P, P.x - 10, P.y, 200);
    return [P.bf.lag, h.sev.at(-1)[5]];
  };
  const [cero, uno, tres] = [0, 1, 3].map(medir);
  assert.deepEqual(cero, [2, 200]);
  casi(uno[0] * 100, 180);
  assert.equal(uno[1], 160);
  assert.ok(tres[0] < uno[0] && tres[1] < uno[1]);
});

test('Brisa de Destello: recarga antes y corre más un momento', () => {
  const { h, P, presencia } = con('brisa', 1),
    antes = pstats(P);
  assert.ok(antes.jump >= 0.1);
  presencia[0].j = 1;
  pasoJugador(h, P, 0.05);
  casi((pstats(P).ms - antes.ms) * 100, 10);
  presencia[0].j = 0;
  for (let t = 0; t < 2.2; t += 0.05) pasoJugador(h, P, 0.05);
  assert.equal(pstats(P).ms, antes.ms);
});

test('Maná Fluido: energía al eliminar, mucha al romper una roca, y Kael se cura sin abusar de las hordas', () => {
  const gana = (rl, tipo) => {
    const { h, P } = con('mana', 1, rl);
    P.lvl = 18; // al máximo: subir de nivel también llenaría la energía
    P.en = 0;
    P.hp = 10;
    spawnMon(tipo);
    const m = h.mons.at(-1);
    killMon(m, P);
    return energiaMaxima(P) ? P.en / energiaMaxima(P) : (P.hp - 10) / pstats(P).maxhp;
  };
  casi(gana('mago', 'r') * 1000, 20);
  casi(gana('mago', 'Di') * 1000, 4);
  casi(gana('mago', 'Mb') * 1000, 150);
  assert.ok(gana('kael', 'r') > 0);
  assert.equal(gana('kael', 'Di'), 0);
});

test('Ojo de Cazador: el anfitrión y la pantalla usan el mismo alcance más largo', () => {
  for (const nivel of [0, 1, 5]) {
    const { h, P } = con('cazador', nivel),
      marca = snap().eo[0],
      lance = crearLance({ P, k: 'q', a: 0, x: P.x, y: P.y });
    assert.equal(lance.mas, alcanceTotal(marca));
    casi(lance.mas * 100, 100 * (1 + 0.06 * FUERZA[nivel]));
    assert.equal(alertaDeCazador(marca) > 0, nivel > 0);
    assert.ok(h);
  }
});

test('Pulso de Vigilia: más curación y escudo cerca de un aliado; solo, la mitad', () => {
  siempre(0.99);
  const cura = (j, Q) => {
    Q.hp = 10;
    heal(Q, 100);
    return Q.hp - 10;
  };
  const solo = con('pulso', 1);
  casi(cura(solo, solo.P) * 10, 1050);
  const dos = partida(jugador('soporte', { pas: [[N('pulso'), 1]] }), jugador('tanque')),
    [A, B] = dos.h.pl;
  Object.assign(B, { x: A.x + 100, y: A.y });
  assert.deepEqual([cura(dos, A), cura(dos, B)].map(Math.round), [110, 110]);
  B.tsh = 100;
  B.bf.tsh = 5;
  dos.presencia[1].x = B.x;
  pasoJugador(dos.h, B, 0.05);
  pasoJugador(dos.h, B, 0.05);
  assert.equal(Math.round(B.tsh), 110, 'se suma una sola vez');
  B.x = A.x + 1000;
  assert.equal(Math.round(cura(dos, B)), 100);
});

test('Pulso de Vigilia repara más rápido en el Bastión', () => {
  const w = WORLDS.findIndex((W) => W.maps?.some((m) => m.vigilia)),
    repara = (nivel) => {
      const { h, P } = con('pulso', nivel, 'mago', { wm: [w, 0] });
      h.vg.E = crearEstructuras(h);
      const e = h.vg.E[0];
      e.hp = e.mh / 2;
      h.t = 100;
      Object.assign(P, { x: e.x, y: e.y });
      pasoEstructuras(h, [P], 0.1);
      return e.hp - e.mh / 2;
    };
  casi((repara(1) / repara(0)) * 100, 125);
});
