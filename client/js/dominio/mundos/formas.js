// Cómo se reparten las rocas en los mapas de los mundos nuevos.
//   sueltas: rocas por zona · paredes: hileras a los lados · abierta: solo en la orilla, alrededor de una arena
export const FORMAS = {
  charcas: { sueltas: 7 },
  raices: { paredes: 1, sueltas: 8 },
  esporas: { paredes: 1, sueltas: 7 },
  nido: { abierta: 1 },
  larva: { sueltas: 6 },
  cresta: { sueltas: 7 },
  descarga: { sueltas: 11 },
  canon: { paredes: 1, sueltas: 6 },
  ciclon: { abierta: 1 },
  pinaculo: { sueltas: 6 },
  borde: { sueltas: 6 },
  astral: { sueltas: 7 },
  sineco: { paredes: 1, sueltas: 5 },
  anillo: { abierta: 1 },
  nucleo: { sueltas: 5 },
};
