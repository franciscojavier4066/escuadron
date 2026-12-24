export const WORLDS = [
  {
    id: 'ceniza',
    n: 'Valle Ceniza',
    col: '#fb923c',
    d: 'Criaturas de ceniza y quitina. El mundo para aprender.',
    maps: [
      { n: 'Cráter de llegada', z: 3, lay: 'pasillo' },
      { n: 'Cañón gris', z: 3, lay: 'valle' },
      { n: 'Nido de quitina', z: 5, lay: 'laberinto' },
      { n: 'Llanura de ceniza', z: 5, lay: 'islas' },
      { n: 'Trono del Coloso', z: 5, lay: 'valle', boss: 1 },
    ],
  },
  { id: 'espora', n: 'Bosque Espora', col: '#a3e635', soon: 1, nm: 6 },
  { id: 'cobre', n: 'Dunas de Cobre', col: '#f59e0b', soon: 1, nm: 6 },
  {
    id: 'glaciar',
    n: 'Glaciar Eco',
    col: '#7dd3fc',
    req: 0,
    d: 'Ríos helados que te congelan y el Rey Troll de Escarcha. Aquí cae el set de Hielo.',
    maps: [{ n: 'Santuario de Escarcha', z: 3, lay: 'hielo', ice: 1, boss: 1, bt: 'Y' }],
  },
  {
    id: 'abismo',
    n: 'Torre del Abismo',
    col: '#e11d48',
    req: 0,
    d: 'Siete pisos, cada uno con un reto distinto. Arriba espera el Señor del Abismo y, al vencerlo, el herrero que mejora tus objetos hasta +9.',
    maps: [{ n: 'Torre del Abismo', z: 7, lay: 'torre', tower: 1, boss: 1, bt: 'A' }],
  },
  {
    id: 'arena',
    n: 'Enfrentamiento',
    col: '#facc15',
    free: 1,
    d: 'Todos contra todos: cada héroe aparece en un lado del mapa. Sube de nivel con los monstruos, cuídate de lo que cae del cielo y de las rocas que ruedan, y sé el último en pie.',
    maps: [{ n: 'Arena del Caos', z: 3, lay: 'arena', pvp: 1 }],
  },
  { id: 'coral', n: 'Abismo Coral', col: '#38bdf8', soon: 1, nm: 7 },
  { id: 'nucleo', n: 'Forja del Núcleo', col: '#ef4444', soon: 1, nm: 7 },
];
export const LAYN = {
    arena: 'Arena abierta',
    torre: 'Torre de 7 pisos',
    pasillo: 'Pasillo',
    valle: 'Valle abierto',
    laberinto: 'Laberinto',
    islas: 'Islas',
    hielo: 'Ríos helados',
  },
  LENN = { 3: 'Corto', 5: 'Medio', 7: 'Largo' };
export const CATA = { n: 'Catacumba del Dragón', z: 2, lay: 'catacumba' };
