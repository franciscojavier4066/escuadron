import { camX, camY } from '../partida/estado.js';
import { H2, W } from '../partida/lienzo.js';

// ¿Se ve algo que está en ese punto del mapa y llega hasta `margen` a su alrededor?
export const aLaVista = ({ x, y }, margen) =>
  x + margen > camX && x - margen < camX + W && y + margen > camY && y - margen < camY + H2;
