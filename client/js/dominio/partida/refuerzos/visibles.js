import { alcanceVisible, efectosVisibles } from '../efectos-objetos.js';
import { nivelDe, valorEnNivel } from './catalogo.js';

// Lo que las pantallas necesitan para dibujar los ataques como son, en un solo número por jugador (`eo` en el resumen):
// los objetos ocupan 2 bits, el nivel del Ojo de Cazador 3 y el de la Cadencia Ágil otros 3.
export const marcaVisible = (P) => efectosVisibles(P) | (nivelDe(P, 'cazador') << 2) | (nivelDe(P, 'cadencia') << 5);
const cazador = (marca) => (marca >> 2) & 7;

export const alcanceTotal = (marca) => alcanceVisible(marca) * (1 + valorEnNivel('cazador', 'alcance', cazador(marca)));
export const rapidezDeBasico = (marca) => 1 + valorEnNivel('cadencia', 'proyectil', (marca >> 5) & 7);
// Hasta qué distancia avisa de las amenazas que no se ven; 0 sin la pasiva.
export const alertaDeCazador = (marca) => valorEnNivel('cazador', 'alerta', cazador(marca));
