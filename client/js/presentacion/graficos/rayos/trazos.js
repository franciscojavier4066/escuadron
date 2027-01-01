// Por dónde va cada rayo, en píxeles de la figura del héroe (28 × 28). No usa el navegador.
export const CUADROS = 16, // la animación se repite cada 16 cuadros
  POR_SEGUNDO = 14,
  ORILLA = 10, // lo que los rayos salen de la figura por cada lado
  LADO_RAYOS = 28 + ORILLA * 2;
// Cuántos rayos salen en cada vuelta de la animación según la fuerza (+7, +8 y +9) y cuánto miden.
export const RAYOS = [null, { cuantos: 3, largo: 8 }, { cuantos: 9, largo: 10 }, { cuantos: 34, largo: 13 }];
const DURA = 3; // cuadros que se ve cada rayo

// De dónde sale el rayo de cada pieza.
const FOCOS = {
  casco: [14, 5],
  amuleto: [14, 12],
  capa: [8, 18],
  armadura: [14, 15],
  arma: [21, 12],
  mano: [6, 14],
  guantes: [19, 17],
  anillo: [8, 17],
  cinturon: [14, 19],
  botas: [14, 25],
  centro: [14, 14], // en la casilla de un objeto
};
export const TIPOS_CON_RAYOS = Object.keys(FOCOS);
// Siempre el mismo número entre 0 y 1 para la misma semilla.
const azar = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const dentro = (v) => Math.max(1 - ORILLA, Math.min(27 + ORILLA, v));

function trazo([x, y], semilla, cuadro, largo) {
  const a = semilla * 2.4 + azar(semilla) * 0.6, // cada uno hacia otro lado, para que rodeen la pieza
    [dx, dy] = [Math.cos(a), Math.sin(a)],
    paso = (largo * (0.75 + azar(semilla + 0.3) * 0.5)) / 4,
    puntos = [];
  for (let k = 0; k <= 4; k++) {
    const lado = k ? (azar(semilla * 3 + cuadro * 7 + k) - 0.5) * 5 : 0,
      lejos = 2 + k * paso;
    puntos.push([dentro(x + dx * lejos - dy * lado), dentro(y + dy * lejos + dx * lado)]);
  }
  return puntos;
}
// Los rayos de un cuadro: cada uno es una lista de puntos [x, y].
export function trazosDeRayos(tipos, fuerza, cuadro) {
  const { cuantos, largo } = RAYOS[fuerza],
    salida = [];
  for (let n = 0; n < cuantos; n++) {
    const edad = (cuadro - Math.floor((n * CUADROS) / cuantos) + CUADROS) % CUADROS;
    if (edad < DURA) salida.push(trazo(FOCOS[tipos[n % tipos.length]], n + 1, edad, largo));
  }
  return salida;
}
