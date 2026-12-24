import { pasoArena } from './arena.js';
import { pasoCharcos } from './charcos.js';
import { pasoLosas } from './losas.js';
import { pasoSierpes } from '../glaciar/sierpes.js';
import { pasoViento } from './viento.js';

// Los peligros del terreno en un paso de la partida. Cada uno solo actúa en su mapa.
export function pasoTerreno(h, live, dt) {
  pasoViento(h, live, dt);
  pasoLosas(h, live, dt);
  pasoSierpes(h, live);
  pasoCharcos(h, live, dt);
  pasoArena(h, dt);
}
