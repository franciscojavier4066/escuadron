import { WW } from '../../comun/constantes.js';
import { clamp } from '../../comun/util.js';
import { CURM, WH } from '../../mundos/mapa.js';
import { WORLDS } from '../../mundos/mundos.js';
import { icode } from '../../objetos/calidad.js';
import { HSET, ITEMS } from '../../objetos/catalogo.js';
import { PROB_TESORO } from '../../objetos/tesoro.js';
import { dropAt, rollQ } from '../botin.js';
import { ht } from '../estado.js';

// Tesoro de una guarida (`tesoro` en mundos/guaridas.js): cada jugador prueba suerte por su cuenta. Lo del Dragón
// (escamas y su set) está en dano.js; las piedras, en piedras.js.
const TIROS = 2; // el objeto se queda con la mejor calidad de estos intentos
const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];

export function darTesoro(h, m) {
  const T = CURM.guarida?.tesoro,
    df = h.df | 0;
  if (!T || !m.fin) return;
  const propios = ITEMS.flatMap((it, i) => (it.mundo === WORLDS[CURM.w].id ? [i] : []));
  h.pl.forEach((Q, dueno) => {
    if (Q.left) return;
    const soltar = (v) => dropAt(h, 'i', v, clamp(m.x, 120, WW - 120), clamp(m.y, 120, WH - 120), 0, dueno);
    if (T.objeto && Math.random() < PROB_TESORO[df])
      soltar(icode(alAzar(propios), rollQ(TIROS), Math.floor(Math.random() * 10000)));
    if (T.pieles) {
      Q.pie = (Q.pie || 0) + T.pieles[df];
      ht(Q.x, Q.y - 60, T.pieles[df], 35);
    }
    if (T.hielo && Math.random() < T.hielo) {
      const id = alAzar(HSET);
      soltar(
        icode(
          ITEMS.findIndex((it) => it.id === id),
          0,
          0,
        ),
      );
    }
  });
}
