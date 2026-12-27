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

// Como viaja por la red: un número por objeto gastado, con su índice en ITEMS (hasta 100) y los puntos perdidos.
export const codificarDesgaste = (indice, puntos) => indice + 100 * Math.floor(puntos);
export const leerDesgaste = (n) => ({ i: n % 100, puntos: Math.floor(n / 100) });
