// Cuánta distancia pedir entre dos peligros fijos en el intento `k` de colocarlos. Los primeros `INTENTOS` piden la
// normal; si la zona se llenó, baja poco a poco hasta `minima` para que al mapa nunca le falte ninguno.
const INTENTOS = 500;
export const INTENTOS_TOTAL = INTENTOS * 4;
export const separacion = (k, normal, minima) =>
  normal - (normal - minima) * Math.max(0, (k - INTENTOS) / (INTENTOS_TOTAL - INTENTOS));
