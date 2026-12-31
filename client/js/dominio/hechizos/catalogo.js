// Hechizos de invocador: los que van en D y F, iguales para todos los héroes. Aquí están sus textos y sus números.
// El orden viaja por la red: los nuevos van al final. `cd`: segundos de recarga (el del Destello lo pone cada mapa).
const pct = (n) => Math.round(n * 100) + ' %';

const APLASTAR = { alcance: 420, base: 300, porNivel: 60 },
  CURACION = { alcance: 450, vida: 0.25, velocidad: 0.25, dura: 2 },
  EXTENUACION = { alcance: 480, debilita: 0.4, dura: 4 },
  BARRERA = { escudo: 0.3, dura: 4 },
  FANTASMAL = { velocidad: 0.3, dura: 8 },
  PURIFICACION = { tenacidad: 0.4, dura: 3 };

export const HECHIZOS = [
  {
    id: 'destello',
    n: 'Destello',
    c: '#ffd166',
    d: 'Te lanzas en línea recta y, mientras dura, esquivas golpes y proyectiles. Es el único que saca de las jaulas.',
  },
  {
    id: 'aplastar',
    n: 'Aplastar',
    c: '#fb923c',
    cd: 60,
    ...APLASTAR,
    d: `Golpea al monstruo más fuerte que tengas cerca con ${APLASTAR.base} de daño verdadero, más ${APLASTAR.porNivel} por nivel. No sirve contra héroes.`,
  },
  {
    id: 'curacion',
    n: 'Curación',
    c: '#4ade80',
    cd: 75,
    ...CURACION,
    d: `Te cura ${pct(CURACION.vida)} de la vida máxima, y también al aliado cercano más herido. Los dos corren ${pct(CURACION.velocidad)} más durante ${CURACION.dura} s.`,
  },
  {
    id: 'extenuacion',
    n: 'Extenuación',
    c: '#c084fc',
    cd: 60,
    ...EXTENUACION,
    d: `Debilita a un enemigo cercano durante ${EXTENUACION.dura} s: camina lento y hace ${pct(EXTENUACION.debilita)} menos de daño. También a los jefes.`,
  },
  {
    id: 'barrera',
    n: 'Barrera',
    c: '#fde68a',
    cd: 60,
    ...BARRERA,
    d: `Te da un escudo de ${pct(BARRERA.escudo)} de tu vida máxima durante ${BARRERA.dura} s.`,
  },
  {
    id: 'fantasmal',
    n: 'Fantasmal',
    c: '#7dd3fc',
    cd: 75,
    ...FANTASMAL,
    d: `Corres ${pct(FANTASMAL.velocidad)} más durante ${FANTASMAL.dura} s y atraviesas las rocas.`,
  },
  {
    id: 'purificacion',
    n: 'Purificación',
    c: '#a7f3d0',
    cd: 60,
    ...PURIFICACION,
    d: `Te quita congelado, lentitud, veneno, fuego, hielo, marcas y debilidad, y te da ${pct(PURIFICACION.tenacidad)} más de tenacidad durante ${PURIFICACION.dura} s.`,
  },
];
export const HECHIZO = Object.fromEntries(HECHIZOS.map((h) => [h.id, h]));
export const LUGARES = ['d', 'f']; // sus teclas
export const lugarDeHechizo = (id) => HECHIZOS.findIndex((h) => h.id === id);
