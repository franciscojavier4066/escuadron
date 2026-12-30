import { corte } from './corte.js';
import { escudo } from './escudo.js';
import { fuego } from './fuego.js';
import { luz } from './luz.js';
import { rayo } from './rayo.js';
import { tiempo } from './tiempo.js';
import { tierra } from './tierra.js';
import { tiro } from './tiro.js';

// Cómo se dibuja cada efecto de habilidad (`k` del efecto). Cada función recibe (q, f, e):
//   q  el lienzo    f  el efecto    e  { al: de 1 a 0, u: de 0 a 1, P: su paleta, t: reloj, x, y: su lugar ahora }
export const FIGURAS = { ...corte, ...escudo, ...fuego, ...luz, ...rayo, ...tiempo, ...tierra, ...tiro };
