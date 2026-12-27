import { WORLDS } from './mundos.js';

// Francotiradores de rifle (pedido de Francisco): tres por mapa, siempre los mismos tres. Avisan con un láser, pegan muy
// fuerte y cambian de lugar después de disparar, para que el equipo vaya a cazarlos.
// Los valores que son una lista van por dificultad: Normal, Difícil, Experto y Diabólico.
export const FRANCO = {
  porMapa: 3,
  inicio: 10, // segundos de calma al aterrizar
  alcance: 900,
  apunta: [1.6, 1.5, 1.35, 1.2], // segundos de láser antes de disparar
  fija: 0.8, // en esta parte de la carga el láser deja de seguir al héroe: es el momento de moverse
  retroceso: 0.4, // segundos que se queda plantado tras el disparo
  espera: [6.5, 6, 5.2, 4.5], // segundos entre el disparo y poder volver a apuntar
  camino: 6, // si tarda más que esto en llegar a su puesto, apunta desde donde esté
  bala: 1150, // px por segundo
  tope: 0.55, // parte de la vida máxima que un disparo no pasa: a un héroe sano no lo mata de un golpe
  lejosDelInicio: 800, // distancia mínima al punto donde aterrizan los héroes
  separados: 450, // distancia entre dos francotiradores de la misma zona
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
  catacumba: { t: 'Fd', efecto: 'fuego' },
};
export const varianteDe = (mapa) => (mapa.drag ? VARIANTES.catacumba : VARIANTES[WORLDS[mapa.w]?.id]) || VARIANTES.ceniza;

// En qué zona va cada uno: repartidos desde la primera hasta la última.
export const zonasDeFrancos = (zonas) =>
  Array.from({ length: FRANCO.porMapa }, (_, i) => Math.round((i * (zonas - 1)) / (FRANCO.porMapa - 1)));
