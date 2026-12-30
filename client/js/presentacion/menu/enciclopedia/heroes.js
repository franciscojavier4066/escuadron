import { heroImg } from '../../graficos/heroes-sprites.js';
import { fichaHtml } from '../heroe/ficha.js';

const heroe = (h) =>
  `<h4 class="ehero">${heroImg(h.id, 1.6)}<span>${h.n}<small>${h.pasiva[0]}: ${h.pasiva[1]}</small></span></h4><div class="kit">${h.habilidades.map(fichaHtml).join('')}</div>`;

export const heroes = (s) =>
  `<p class="in">Cada habilidad tiene una preparación muy corta antes de su efecto. La definitiva (R) se aprende en el nivel 6.</p>${s.heroes.map(heroe).join('')}`;
