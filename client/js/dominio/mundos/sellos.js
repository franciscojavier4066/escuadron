// Los sellos de la Torre del Abismo, piso 5 (pedido de Francisco): se recogen, se llevan al altar y, mientras tanto,
// los demonios persiguen a quien los carga. Los lugares van como parte del ancho y del alto del piso.
export const SELLOS = {
  altar: [0.5, 0.12],
  extra: 2, // salen tantos sellos como jugadores más estos: a todos les toca más de un viaje
  lugares: [
    [0.13, 0.68],
    [0.87, 0.68],
    [0.5, 0.92],
    [0.13, 0.42],
    [0.87, 0.42],
    [0.3, 0.92],
    [0.7, 0.92],
  ],
  recoger: 55, // a esta distancia se recoge; cada héroe carga uno a la vez
  depositar: 110, // radio del altar
  colocar: 2, // segundos que hay que aguantar en el altar para dejarlo
  acoso: {
    cada: 0.8, // segundos entre un grupo y otro mientras alguien carga
    grupo: [2, 1], // cuántos salen por portador: base y por jugador
    tope: [8, 3], // cuántos puede haber además de los del asedio: base y por jugador
    lejos: [330, 460], // salen en círculo alrededor del portador
  },
};
