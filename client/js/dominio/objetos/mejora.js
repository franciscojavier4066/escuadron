export function smCost(lv) {
  const c = UPC[lv];
  return c
    ? {
        p: c[0],
        g: c[1],
        m: [
          [c[2][0], c[2][1]],
          [3, c[3]],
        ],
      }
    : null;
}
export const MATS = [
  {
    id: 'nc',
    n: 'Núcleo de ceniza',
    c: '#fb923c',
    w: 'Coloso del vacío y último subjefe de los demás mapas de Valle Ceniza; a veces, otros subjefes de Valle Ceniza, Cuenca de Peste, Cumbre de Tormenta, Grieta del Vacío y Bastión Carmesí',
  },
  {
    id: 'ce',
    n: 'Cristal de escarcha',
    c: '#7dd3fc',
    w: 'Rey Troll de Escarcha (Glaciar Eco); siempre el último Acechador de sus mapas y a veces los subjefes; Heraldo del trueno (Cumbre de Tormenta); tras el portal, el Leviatán de Escarcha y el Ave del Trueno',
  },
  {
    id: 'cb',
    n: 'Corazón de brasa',
    c: '#ef4444',
    w: 'Dragón de la Catacumba, Larva madre (Cuenca de Peste) y Señor de la Sangre (Bastión Carmesí); tras el portal, la Hidra de la Ciénaga y el Primer Vampiro',
  },
  {
    id: 'fa',
    n: 'Fragmento del abismo',
    c: '#e11d48',
    w: 'Cada piso de la Torre del Abismo, el Señor del Abismo y el Devorador del vacío (Grieta del Vacío); tras el portal, el Ojo de la Nada',
  },
];
// herrero: [éxito, oro, [material, cantidad], fragmentos del abismo] para llegar a cada nivel
export const UPC = [
  null,
  [1, 150, [0, 1], 1],
  [0.9, 300, [0, 2], 1],
  [0.8, 500, [0, 3], 2],
  [0.7, 800, [1, 1], 2],
  [0.6, 1200, [1, 2], 3],
  [0.5, 1800, [1, 3], 4],
  [0.4, 2600, [2, 1], 5],
  [0.3, 3600, [2, 2], 6],
  [0.2, 5000, [2, 3], 8],
];
const UPM = (u) => 1 + 0.07 * Math.max(0, Math.min(9, u | 0));
// Al mejorar un objeto no crecen lo que resta (el peso) ni la energía por segundo: con todo al máximo sobraría siempre.
export const upS = (s0, u) => {
  const o = {};
  for (const k in s0) o[k] = s0[k] < 0 || k === 'ren' ? s0[k] : s0[k] * UPM(u);
  return o;
};
export const BAGMAX = 6,
  BAGST = 10;
