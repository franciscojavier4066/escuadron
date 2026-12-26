import { WW } from '../comun/constantes.js';
import { WH, gateY } from '../mundos/mapa.js';
import { alcanzable, tocaRoca } from '../mundos/obstaculos.js';

const AIRE = 24, // separación entre el objeto y la roca, para que se vea completo
  PASO = 20,
  LEJOS = 320,
  MUY_LEJOS = 700; // si cerca no hay lugar: dentro de una pared de varias rocas de ancho

// Quién lo va a recoger: su dueño o, si no tiene o está lejos, el héroe vivo más cercano.
function quienRecoge(h, d) {
  const vivo = (P) => P && !P.dead && !P.left,
    lejos = (P) => Math.hypot(P.x - d.x, P.y - d.y),
    dueno = h.pl[d.o];
  if (vivo(dueno) && lejos(dueno) < 900) return dueno;
  return h.pl.filter(vivo).sort((a, b) => lejos(a) - lejos(b))[0] || d;
}

// Deja en el suelo algo que cae. Si quedó sobre una roca, o donde nadie llega, lo recorre
// al lugar libre más cercano, de preferencia del lado de quien lo va a recoger.
export function soltar(h, d) {
  const arriba = Math.max(20, gateY(h.gz || 0) + 20),
    sirve = (x, y) =>
      x >= 20 && x <= WW - 20 && y >= arriba && y <= WH - 20 && !tocaRoca(x, y, AIRE, h.mid) && alcanzable(x, y, h.mid);
  if (!sirve(d.x, d.y)) {
    const P = quienRecoge(h, d);
    let mejor = null,
      menor = 1e9;
    for (let r = PASO; r <= (mejor ? LEJOS : MUY_LEJOS); r += PASO)
      for (let k = 0; k < 24; k++) {
        const x = d.x + Math.cos((k / 24) * 6.283) * r,
          y = d.y + Math.sin((k / 24) * 6.283) * r,
          costo = r + Math.hypot(P.x - x, P.y - y);
        if (costo < menor && sirve(x, y)) {
          menor = costo;
          mejor = { x, y };
        }
      }
    if (mejor) Object.assign(d, mejor);
  }
  h.dr.push(d);
}
