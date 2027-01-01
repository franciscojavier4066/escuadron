import { SVE, SVP } from './pasivas-catalogo.js';

// Evoluciones: cuando todas tus pasivas de la partida están al máximo, dos de ellas se juntan en una mucho mejor.
// Cada combinación tiene la suya, y las pasivas sueltas evolucionan con otra de su misma familia. Son 3 familias y caben
// 4 pasivas o más, así que siempre hay al menos dos de la misma: quien llega al máximo nunca se queda sin evolución.
const FAMILIAS = {
  elementos: ['bola', 'hielo', 'chispa', 'estrella', 'rebote', 'aislante', 'mana', 'cazador', 'rastreador'],
  acero: ['rastro', 'cuchillas', 'espinas', 'onda', 'eco', 'filo', 'cadencia', 'piel', 'firme'],
  vida: ['iman', 'corazon', 'drenaje', 'luz', 'reserva', 'brisa', 'pulso', 'pacto', 'retorno'],
};
// El orden viaja por la red y `id` se guarda en el perfil: las nuevas van al final.
export const EVOLUCIONES = [
  {
    id: 'plaga',
    de: 'peste',
    n: 'Plaga infernal',
    c: '#bef264',
    d: 'Dejas un río de fuego verde y lanzas 3 bolas a la vez que estallan en más charcos.',
  },
  {
    id: 'cero',
    de: 'glacial',
    n: 'Cero absoluto',
    c: '#a5f3fc',
    d: 'Rayos de hielo sobre 8 enemigos y, cada 3 descargas, todo lo que te rodea queda congelado.',
  },
  {
    id: 'supernova',
    de: 'solar',
    n: 'Supernova',
    c: '#fdba74',
    d: 'Diez llamas giran a tu alrededor y cada 3 segundos el sol estalla y quema a todos los cercanos.',
  },
  {
    id: 'hidra',
    de: 'coraza',
    n: 'Abrazo de la hidra',
    c: '#4ade80',
    d: 'Un aura tóxica enorme envenena y frena a todos, y te cura por cada enemigo que toca.',
  },
  {
    id: 'cataclismo',
    familia: 'elementos',
    n: 'Cataclismo',
    c: '#f472b6',
    d: 'Caen 3 meteoros de fuego, hielo y rayo sobre los grupos más grandes: queman, frenan y aturden.',
  },
  {
    id: 'huracan',
    familia: 'acero',
    n: 'Huracán de acero',
    c: '#e2e8f0',
    d: 'Seis hojas gigantes giran a tu alrededor y una onda cortante golpea y aturde a todos los cercanos.',
  },
  {
    id: 'fenix',
    familia: 'vida',
    n: 'Corazón de fénix',
    c: '#fbbf24',
    d: 'Te curas sin parar, un escudo dorado te cubre a menudo y cada latido quema a los enemigos cercanos.',
  },
];
const lugar = (id) => SVP.findIndex((s) => s.id === id);
const parejas = (ids) => ids.flatMap((a, k) => ids.slice(k + 1).map((b) => [lugar(a), lugar(b)]));
const esCombinacion = (a, b) => SVE.some((E) => (E.a === a && E.b === b) || (E.a === b && E.b === a));

// Qué dos pasivas dan cada evolución: { u: evolución, a, b, e: combinación que ya formaban, o -1 }.
// Las parejas que son combinación solo evolucionan por la suya. El orden viaja por la red: las parejas de las 12 primeras
// pasivas conservan su lugar y las que llevan una más nueva van después, por tandas.
const TANDAS = [12, 25, 26]; // cuántas pasivas había antes de agregar cada tanda
const tanda = (R) => TANDAS.filter((n) => Math.max(R.a, R.b) >= n).length;
export const RECETAS = EVOLUCIONES.flatMap((E, u) => {
  const e = SVE.findIndex((C) => C.id === E.de);
  if (e >= 0) return [{ u, a: SVE[e].a, b: SVE[e].b, e }];
  return parejas(FAMILIAS[E.familia])
    .filter(([a, b]) => !esCombinacion(a, b))
    .map(([a, b]) => ({ u, a, b, e: -1 }));
}).sort((x, y) => tanda(x) - tanda(y));
// En una oferta, los números desde este son recetas y no pasivas.
export const OFERTA_EVOLUCION = 100;
export const recetaDeOferta = (i) => RECETAS[i - OFERTA_EVOLUCION] || null;
