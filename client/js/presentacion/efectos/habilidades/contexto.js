import { destinoDeSalto, puntoAlcanzable, segundosDeVuelo } from '../../../dominio/heroes/desplazamiento.js';
import { KITS } from '../../../dominio/heroes/kits/index.js';
import { MON } from '../../../dominio/mundos/monstruos.js';
import { areaVisible } from '../../../dominio/partida/efectos-objetos.js';
import { alcanceTotal } from '../../../dominio/partida/refuerzos/visibles.js';
import { enCirculo, enCono, enLinea } from '../../../dominio/partida/habilidades/objetivos.js';
import { posOf } from '../../partida/actualizar.js';
import { FX, G, mvList } from '../../partida/estado.js';
import { pxb } from '../crear.js';
import { paletaDe } from '../paletas.js';

export const poner = (...lista) => FX.push(...lista.map((f) => ({ ...f, m: f.t })));
// Lo que queda un rato en el mapa. Se quita antes si el anfitrión avisa que se rompió.
export const quitar = (i, k, x, y) => {
  const cerca = FX.filter((f) => f.zona === i + k && Math.hypot(f.x - x, f.y - y) < 90);
  for (const f of cerca) f.t = 0;
};
// Con los mismos tamaños que usa la partida: `r` es lo que mide cada uno.
export const enemigos = () => mvList().map((v) => Object.assign(v, { r: MON[v.t].r }));

// Todo lo que un efecto necesita: quién (`i`), hacia dónde y las medidas del catálogo, ya con sus objetos.
export function contexto(i, k, { x, y, tx, ty }) {
  const rl = G.rl[i],
    kit = KITS[rl][k],
    marca = (G.eo || [])[i],
    a = Math.atan2(ty - y, tx - x),
    destino = kit.salto && destinoDeSalto(kit.salto, { x, y }, { x: tx, y: ty }),
    c = {
      i,
      rl,
      k,
      kit,
      a,
      x0: x,
      y0: y,
      ...puntoAlcanzable(kit, { x, y }, tx, ty), // x, y: el punto donde cae
      destino,
      vuelo: segundosDeVuelo(kit, { x, y }, destino),
      grande: kit.redonda ? areaVisible(marca) : 1,
      lejos: alcanceTotal(marca),
      pal: paletaDe(rl, k),
      aqui: () => posOf(i),
      poner: (...lista) => poner(...lista.map((f) => ({ pal: c.pal, a, ...f }))),
      zona: (f) => c.poner({ zona: i + k, suelo: 1, ...f }),
      enCirculo: (cx, cy, radio, radio0) => enemigos().filter((m) => enCirculo(m, { x: cx, y: cy, radio, radio0 })),
      enCono: () => enemigos().filter((m) => enCono(m, { ...c.aqui(), a, ...kit })),
      enLinea: (largo, ancho, giro = 0) =>
        enemigos().filter((m) => enLinea(m, { x: c.aqui().x, y: c.aqui().y, a: a + giro, largo, ancho })),
      // El golpe sobre cada enemigo: estrella y chispas del color de la habilidad.
      impactar(lista) {
        for (const m of lista.slice(0, 14)) {
          c.poner({ k: 'golpe', x: m.x, y: m.y, r: 20 + m.r * 0.5, t: 0.26 });
          pxb(m.x, m.y, c.pal, 9, 230, 0.4, { a, h: 1.1, dr: 3 });
        }
      },
      // Silueta del héroe que se queda atrás.
      sombra: (f) => poner({ k: 'sombra', i, a, pal: c.pal, ...f }),
    };
  return c;
}
