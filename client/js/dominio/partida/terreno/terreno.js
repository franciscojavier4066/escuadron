import { pasoArena } from './arena.js';
import { pasoCharcos } from './charcos.js';
import { pasoLosas } from './losas.js';
import { pasoSierpes } from '../glaciar/sierpes.js';
import { pasoViento } from './viento.js';
import { pasoBrotes } from '../peste/brotes.js';
import { pasoToxicos } from '../peste/charcos.js';
import { pasoColmenas } from '../peste/colmenas.js';
import { pasoNubes } from '../peste/nubes.js';
import { pasoSemilla } from '../peste/semilla.js';
import { pasoCanon } from '../tormenta/canon.js';
import { pasoPararrayos } from '../tormenta/pararrayos.js';
import { pasoRayos } from '../tormenta/rayos.js';
import { pasoAnillos } from '../vacio/anillos.js';
import { pasoFisuras } from '../vacio/fisuras.js';
import { pasoGrietas } from '../vacio/grietas.js';
import { pasoVacios } from '../vacio/zonas.js';

// Los peligros del terreno en un paso de la partida. Cada uno solo actúa en su mapa.
export function pasoTerreno(h, live, dt) {
  pasoViento(h, live, dt);
  pasoLosas(h, live, dt);
  pasoSierpes(h, live);
  pasoCharcos(h, live, dt);
  pasoArena(h, dt);
  pasoToxicos(h, live, dt);
  pasoNubes(h, live, dt);
  pasoBrotes(h, live, dt);
  pasoColmenas(h, live, dt);
  pasoSemilla(h, live, dt);
  pasoPararrayos(h, live, dt);
  pasoRayos(h, live, dt);
  pasoCanon(h, live, dt);
  pasoGrietas(h, live, dt);
  pasoFisuras(h, live);
  pasoAnillos(h);
  pasoVacios(h, live, dt);
}
