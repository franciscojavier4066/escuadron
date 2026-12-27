import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { ROLE_IDS } from '../client/js/dominio/heroes/heroes.js';
import { TIPOS_VISIBLES, aspectoEquipo, claveAspecto } from '../client/js/dominio/objetos/aspecto.js';
import { QC } from '../client/js/dominio/objetos/calidad.js';
import { KIND } from '../client/js/dominio/objetos/equipo.js';
import { normProf } from '../client/js/dominio/perfil/perfil.js';
import { LADO, POSES, componerHeroe } from '../client/js/presentacion/graficos/heroe/componer.js';
import { crearBolsaVM } from '../client/js/presentacion/hud/inventario/viewmodel.js';
import { crearEquipoVM } from '../client/js/presentacion/menu/equipo/viewmodel.js';

const dibujo = (...a) => JSON.stringify(componerHeroe(...a));

test('aspecto: una pieza por tipo con su calidad, sin anillos ni amuletos', () => {
  const a = aspectoEquipo(['anillo', 'filo', 'capa', 'daga'], [[0], [2, 7, 3], [9]]);
  assert.deepEqual(a, { capa: { id: 'capa', q: 3 }, arma: { id: 'filo', q: 2 } });
});

test('aspecto: solo cuentan las piezas que caben en la misión, también los anillos', () => {
  assert.deepEqual(aspectoEquipo(['anillo', 'filo', 'capa'], [], 2), { arma: { id: 'filo', q: 0 } });
});

test('aspecto: aguanta lo que mande mal otro jugador', () => {
  for (const [lo, lq] of [
    [undefined, undefined],
    ['filo', 3],
    [[null, 5, {}, 'constructor', '__proto__', 'noexiste'], [null]],
  ])
    assert.deepEqual(aspectoEquipo(lo, lq), {});
  assert.deepEqual(aspectoEquipo(['filo'], [null]), { arma: { id: 'filo', q: 0 } });
});

test('aspecto: la clave cambia con la pieza y con la calidad', () => {
  const claves = [aspectoEquipo([]), aspectoEquipo(['filo']), aspectoEquipo(['filo'], [[1]]), aspectoEquipo(['capa'])];
  assert.equal(new Set(claves.map(claveAspecto)).size, 4);
});

// Huella de las seis poses de cada héroe antes de que existieran las capas de equipo.
const SIN_NADA = {
  luchador: '0c31a6c6890a',
  kael: '148a0c542c44',
  tanque: '6e520693c1c7',
  gorrak: '19ec08bb0ce1',
  soporte: 'd8b71d76a990',
  tempo: '43b2a9d2153a',
  tirador: '193c3a89eaba',
  sable: '6ffe258390ef',
  mago: '765fbc06e174',
  voltra: '8f9beb92a497',
};
test('dibujo: sin equipo, cada héroe se ve igual que siempre', () => {
  for (const id of ROLE_IDS) {
    const poses = POSES.map((p) => dibujo(id, p)).join();
    assert.equal(createHash('sha1').update(poses).digest('hex').slice(0, 12), SIN_NADA[id], id);
  }
});

test('dibujo: cada pieza de un tipo visible se nota en todos los héroes y poses', () => {
  for (const [id, tipo] of Object.entries(KIND).filter(([, t]) => TIPOS_VISIBLES.includes(t)))
    for (const heroe of ROLE_IDS)
      for (const pose of POSES) {
        const g = componerHeroe(heroe, pose, { [tipo]: { id, q: 0 } });
        assert.ok(g.length === LADO && g.every((f) => f.length === LADO));
        // Con el arma en el aire no se ve la mano derecha, donde Égida lleva también su escudo.
        if (pose === 'sinArma' && (tipo === 'arma' || (tipo === 'mano' && heroe === 'tanque'))) continue;
        assert.notEqual(JSON.stringify(g), dibujo(heroe, pose), `${id} en ${heroe}, ${pose}`);
      }
});

test('dibujo: la calidad cambia el color de los detalles', () => {
  for (const [id, tipo] of Object.entries(KIND).filter(([, t]) => TIPOS_VISIBLES.includes(t)))
    for (const q of [1, 2, 3]) {
      const g = componerHeroe('kael', 'quieto', { [tipo]: { id, q } });
      assert.ok(g.flat().includes(QC[q]), `${id} con calidad ${q}`);
    }
});

test('dibujo: el tanque conserva su escudo al equipar un arma y lo cambia por el que se ponga', () => {
  const azul = (a) => componerHeroe('tanque', 'quieto', a).flat().includes('#38bdf8');
  assert.equal(azul({ arma: { id: 'dmaza', q: 0 } }), true);
  assert.equal(azul({ mano: { id: 'descudo', q: 0 } }), false);
});

test('pantallas: Equipo e inventario de la partida muestran lo puesto con su calidad', () => {
  const p = normProf({ role: 'mago', slots: 4, items: { filo: { q: 2, sd: 1 }, capa: 1 }, lo: ['filo', 'capa'] }),
    puesto = { capa: { id: 'capa', q: 0 }, arma: { id: 'filo', q: 2 } },
    leer = () => p;
  assert.deepEqual(crearEquipoVM({ leer, guardar() {} }).estado().aspecto, puesto);
  const mision = { nivel: 1, botin: [], heroe: 'mago', piezas: 8 };
  assert.deepEqual(crearBolsaVM({ leer, leerMision: () => mision }).estado().aspecto, puesto);
});
