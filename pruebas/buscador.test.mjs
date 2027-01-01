import test from 'node:test';
import assert from 'node:assert/strict';
import { coincide, normalizar, palabrasDe, tramos } from '../client/js/presentacion/menu/enciclopedia/buscador/coincidencias.js';
import { buscar } from '../client/js/presentacion/menu/enciclopedia/buscador/buscar.js';

const esta = (texto, consulta) => coincide(normalizar(texto), palabrasDe(consulta));

test('buscador: no importan acentos, mayúsculas, plurales ni el orden', () => {
  assert.ok(esta('Dragón de la Catacumba', 'dragon'));
  assert.ok(esta('Poción de energía', 'POCIONES'));
  assert.ok(esta('Casco de Hielo', 'hielo cascos'));
  assert.ok(esta('Quita 20 de daño', 'daño'));
  assert.ok(esta('Casco', 'cas'));
});

test('buscador: cada palabra cuenta desde su inicio y deben estar todas', () => {
  assert.ok(!esta('Un tesoro', 'oro'));
  assert.ok(!esta('Casco de Hielo', 'casco dragón'));
});

test('buscador: resalta en la posición del texto original', () => {
  const texto = 'El Dragón 🐉 y los dragones';
  assert.deepEqual(
    tramos(texto, palabrasDe('dragón')).map(([a, b]) => texto.slice(a, b)),
    ['Dragón', 'dragon'],
  );
});

const secciones = [
  { id: 'obj', n: 'Objetos' },
  { id: 'mon', n: 'Monstruos' },
];
const ficha = (seccion, titulo, texto, tema = '') => ({
  seccion,
  cabeza: tema || null,
  tema,
  titulo,
  texto: `${titulo} ${texto}`,
});
const fichas = [
  ficha('obj', 'Capa', 'Lo suelta el Coloso', 'Capas'),
  ficha('obj', 'Yelmo', 'Vida', 'Cascos'),
  ficha('mon', 'Coloso del vacío', 'Jefe'),
];

test('buscador: primero lo que coincide en el nombre, junto por sección', () => {
  const r = buscar(fichas, secciones, 'coloso');
  assert.equal(r.total, 2);
  assert.deepEqual(
    r.secciones.map((s) => [s.n, s.grupos[0].fichas[0].titulo]),
    [
      ['Monstruos', 'Coloso del vacío'],
      ['Objetos', 'Capa'],
    ],
  );
});

test('buscador: el subtítulo también cuenta y una sección se encuentra por su nombre', () => {
  assert.equal(buscar(fichas, secciones, 'cascos').secciones[0].grupos[0].fichas[0].titulo, 'Yelmo');
  assert.deepEqual(
    buscar(fichas, secciones, 'monstruos').accesos.map((s) => s.id),
    ['mon'],
  );
});

test('buscador: con una letra o solo signos no busca; sin coincidencias da cero', () => {
  assert.equal(buscar(fichas, secciones, 'c'), null);
  assert.equal(buscar(fichas, secciones, ' ? '), null);
  assert.equal(buscar(fichas, secciones, 'zzz').total, 0);
});
