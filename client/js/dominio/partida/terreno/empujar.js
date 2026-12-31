import { svEvt } from '../pasivas.js';
import { nivelDe } from '../refuerzos/catalogo.js';
import { parteDeEmpuje } from '../refuerzos/defensa.js';

// Mueve a un héroe de golpe. Cada jugador lleva su propia posición, así que se le avisa y su pantalla lo mueve.
// `fuerza`: píxeles que lo recorre alejándolo de (x, y); negativa lo jala hacia ahí.
export function empujar(h, P, x, y, fuerza) {
  if (P.dead || P.left || P.bd || P.j || P.bf.inv > 0) return;
  svEvt('xe', x, y, h.pl.indexOf(P), fuerza * parteDeEmpuje(nivelDe(P, 'firme')));
}
