// Cómo se reparten las rocas en los mapas de los mundos nuevos.
//   sueltas: rocas por zona · paredes: hileras a los lados · abierta: solo en la orilla, alrededor de una arena
export const FORMAS = {
  charcas: { sueltas: 7 },
  raices: { paredes: 1, sueltas: 8 },
  esporas: { paredes: 1, sueltas: 7 },
  nido: { abierta: 1 },
  larva: { sueltas: 6 },
};
