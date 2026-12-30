import { KITS } from '../../../dominio/heroes/kits/index.js';
import { G, setShake } from '../../partida/estado.js';
import { posOf } from '../../partida/actualizar.js';
import { bolt, pxb } from '../crear.js';
import { paletaDe } from '../paletas.js';
import { poner, quitar } from './contexto.js';

const UNIDOS = 1 << 19; // el bit del vínculo en el estado del jugador
const estalla = (e, k, t = 0.6) => poner({ k, x: e.x, y: e.y, r: e.r, t, pal: e.pal });
// Lo que solo sabe el anfitrión, por héroe y tecla. `e`: { i, x, y, a, b, r, pal }.
const SUCESOS = {
  // Un proyectil rebotó en el escudo.
  tanquew(e) {
    poner({ k: 'golpe', x: e.x, y: e.y, r: 30, a: 0.4, t: 0.25, pal: e.pal });
    pxb(e.x, e.y, e.pal, 12, 260, 0.35, { dr: 3 });
  },
  // Se acabó lo que el domo podía absorber.
  tanquer(e) {
    quitar(e.i, 'r', e.x, e.y);
    estalla(e, 'trozos', 0.8);
    setShake(0.2);
  },
  // La corteza bloqueó un golpe.
  gorrakw(e) {
    estalla({ ...e, r: 60 }, 'trozos', 0.5);
    pxb(e.x, e.y, e.pal, 26, 380, 0.5, { g: 600, up: 100, dr: 2, s: 8 });
  },
  // Con quién quedó unido.
  soportew({ i, a, pal }) {
    const unido = (j) => !G.pl[j]?.[6] && G.pl[j]?.[14] & UNIDOS,
      nace = performance.now();
    poner({
      k: 'lazo',
      ...posOf(i),
      pi: i,
      t: KITS.soporte.w.dura,
      pal,
      // Recién lanzado, el estado puede tardar un poco en llegar.
      con: () => (performance.now() - nace < 600 || (unido(i) && unido(a)) ? posOf(a) : null),
    });
    poner({ k: 'plus', ...posOf(a), r: 40, t: 0.9, pal });
  },
  // Alguien se levantó.
  soporter: (e) => estalla(e, 'columna', 1),
  // El eco de la aguja.
  tempoq(e) {
    quitar(e.i, 'q', e.x, e.y);
    poner(
      { k: 'clock', x: e.x, y: e.y, r: e.r, t: 0.45, pal: e.pal },
      { k: 'ring', x: e.x, y: e.y, r: e.r, fill: 1, t: 0.35, pal: e.pal },
    );
  },
  // Pisaron la trampa (o se quitó para poner otra).
  tiradorw(e) {
    quitar(e.i, 'w', e.x, e.y);
    if (!e.a) estalla(e, 'red', KITS.tirador.w.aturde * 0.6);
  },
  // Alguien cruzó la jaula.
  voltraw(e) {
    bolt(e.x + 20, e.y - 90, e.x, e.y, '#ffd166', 0.3);
    poner({ k: 'golpe', x: e.x, y: e.y, r: 34, a: 0.2, t: 0.3, pal: e.pal });
  },
  // El clon estalló.
  voltrae(e) {
    quitar(e.i, 'e', e.x, e.y);
    poner({ k: 'ring', x: e.x, y: e.y, r: e.r, fill: 1, t: 0.4, pal: e.pal });
    for (let n = 0; n < 6; n++) bolt(e.x, e.y, e.x + Math.cos(n * 1.05) * e.r, e.y + Math.sin(n * 1.05) * e.r, '#e0f2fe', 0.3);
  },
};
export function suceso(i, k, x, y, a, b) {
  const rl = G.rl[i];
  SUCESOS[rl + k]?.({ i, x, y, a, b, r: KITS[rl][k].radio, pal: paletaDe(rl, k) });
}
