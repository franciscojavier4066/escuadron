import { WORLDS } from './mundos.js';

// Francotiradores de rifle (pedido de Francisco): seis por mapa, siempre los mismos seis. Avisan con un láser y pegan muy
// fuerte. El que ya vio a un héroe no lo pierde: lo sigue y le dispara hasta que uno de los dos caiga, para que el equipo
// vaya a cazarlos.
// Los valores que son una lista van por dificultad: Normal, Difícil, Experto y Diabólico.
export const FRANCO = {
  porMapa: 6,
  inicio: 10, // segundos de calma al aterrizar
  alcance: 900, // desde aquí ve a un héroe y le apunta
  tiro: 1350, // hasta dónde llega la bala: correr hacia atrás mientras apunta no basta
  pierde: 850, // si el héroe que persigue se aleja más que esto, corre tras él
  carrera: 250, // px por segundo cuando corre: lo que un héroe sin botas, un poco más
  apunta: [1.6, 1.5, 1.35, 1.2], // segundos de láser antes de disparar
  fija: 0.8, // en esta parte de la carga el láser deja de seguir al héroe: es el momento de moverse
  retroceso: 0.4, // segundos que se queda plantado tras el disparo
  espera: [6.5, 6, 5.2, 4.5], // segundos entre el disparo y poder volver a apuntar
  camino: 6, // si tarda más que esto en llegar a su puesto, apunta desde donde esté
  bala: 1150, // px por segundo
  tope: 0.55, // parte de la vida máxima que un disparo no pasa: a un héroe sano no lo mata de un golpe
  lejosDelInicio: 800, // distancia mínima al punto donde aterrizan los héroes
  separados: 450, // distancia entre dos francotiradores de la misma zona
  ronda: [520, 800], // a qué distancia del héroe que persigue busca su siguiente puesto
};

// Qué francotirador sale en cada mundo (sus datos están en monstruos.js) y qué deja su bala en el héroe.
const VARIANTES = {
  ceniza: { t: 'Fc', efecto: 'fuego' },
  peste: { t: 'Fp', efecto: 'veneno' },
  glaciar: { t: 'Fg', efecto: 'hielo' },
  tormenta: { t: 'Ft', efecto: 'descarga' },
  vacio: { t: 'Fv', efecto: 'sin-escudo' },
  carmesi: { t: 'Fs', efecto: null }, // el suyo roba vida y marca (`roba` y `marca` en monstruos.js)
  abismo: { t: 'Fa', efecto: 'fuego' },
  vigilia: { t: 'Fb', efecto: 'fuego' },
  catacumba: { t: 'Fd', efecto: 'fuego' },
};
export const efectoDe = (t) => Object.values(VARIANTES).find((v) => v.t === t)?.efecto;
export const varianteDe = (mapa) => (mapa.drag ? VARIANTES.catacumba : VARIANTES[WORLDS[mapa.w]?.id]) || VARIANTES.ceniza;

// En qué zona va cada uno: repartidos desde la primera hasta la última.
export const zonasDeFrancos = (zonas) =>
  Array.from({ length: FRANCO.porMapa }, (_, i) => Math.round((i * (zonas - 1)) / (FRANCO.porMapa - 1)));
