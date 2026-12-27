import { segmentoDe } from './segmentos.js';

// Puntos de efectividad que pierde cada tipo de objeto según cómo se usa:
//   basico / habilidad: por cada ataque o habilidad que lanzas
//   golpe:  por recibir daño igual a toda tu vida
//   camino: por cada 1000 px caminados
export const DESGASTE = {
  arma: { basico: 0.02, habilidad: 0.03 },
  guantes: { basico: 0.02, habilidad: 0.03 },
  tomo: { habilidad: 0.12 },
  anillo: { habilidad: 0.12 },
  amuleto: { habilidad: 0.12 },
  casco: { golpe: 1.5 },
  armadura: { golpe: 1.5 },
  escudo: { golpe: 1.5 },
  capa: { golpe: 0.7, camino: 0.15 },
  cinturon: { golpe: 0.7, camino: 0.15 },
  botas: { camino: 0.3 },
};
export const desgastePorUso = (id, uso) => DESGASTE[segmentoDe(id)]?.[uso] || 0;

// Como viaja por la red: un número por objeto gastado, con su índice en ITEMS y los puntos perdidos (hasta 999).
// Las centenas del índice van arriba: los primeros 100 objetos tienen el mismo código que antes.
const CENTENA = 1e5;
export const codificarDesgaste = (indice, puntos) =>
  (indice % 100) + 100 * Math.min(999, Math.floor(puntos)) + CENTENA * Math.floor(indice / 100);
export const leerDesgaste = (n) => ({
  i: (n % 100) + 100 * Math.floor(n / CENTENA),
  puntos: Math.floor(n / 100) % 1000,
});
