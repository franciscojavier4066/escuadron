import { KITS } from '../../heroes/kits/index.js';
import { dmgMon } from '../dano.js';
import { masAlcance, tamanoDeArea } from '../efectos-objetos.js';
import { pstats } from '../estadisticas.js';
import { DK, FC, H, setDK, setFC } from '../estado.js';
import { alcanceDeCazador } from '../refuerzos/apoyo.js';
import { rebote } from '../refuerzos/golpes.js';
import { enCirculo, enCono, enLinea } from './objetivos.js';

// Una habilidad en el momento de su efecto: quién, hacia dónde (`a`, `x`, `y`) y lo que necesita para pegar.
// `lance` = { P, k, a, x, y }: el rumbo y el punto se fijan al pulsarla; el héroe puede haberse movido.
export function crearLance({ P, k, a, x, y }) {
  const kit = KITS[P.rl][k],
    S = pstats(P),
    [parte, fijo, nivel] = kit.dmg || [0, 0, 0],
    base = (S.atk + S.ap) * parte + fijo + nivel * P.lvl,
    grande = kit.redonda ? tamanoDeArea(P) : 1;
  const enemigos = () => H.mons.filter((m) => m.hp > 0 && m.pv !== P);
  const c = {
    P,
    k,
    a,
    x,
    y,
    kit,
    S,
    grande,
    mas: masAlcance(P) * alcanceDeCazador(P),
    zona: null, // el último círculo que revisó, para el Orbe de Singularidad
    enemigos,
    enCirculo(cx, cy, r, r0 = 0) {
      const radio = r * grande,
        radio0 = r0 * grande;
      c.zona = { x: cx, y: cy, r: radio };
      return enemigos().filter((m) => enCirculo(m, { x: cx, y: cy, radio, radio0 }));
    },
    enCono: () => enemigos().filter((m) => enCono(m, { x: P.x, y: P.y, a, ...kit })),
    enLinea: (largo, ancho, giro = 0) => enemigos().filter((m) => enLinea(m, { x: P.x, y: P.y, a: a + giro, largo, ancho })),
    danoBase: base,
    // `cuanto`: qué parte de su daño, número o función del enemigo. Lo que dura después de lanzarla sigue contando como esa habilidad.
    danar: (lista, cuanto = 1, critico = 0) =>
      c.danarCon(lista, (m) => base * (typeof cuanto === 'function' ? cuanto(m) : cuanto), critico),
    danarCon(lista, dano, critico = 0) {
      const antes = [DK, FC];
      setDK(k);
      setFC(critico);
      let golpe = 0;
      for (const m of lista) dmgMon(m, (golpe = typeof dano === 'function' ? dano(m) : dano), P, S);
      setDK(antes[0]);
      setFC(antes[1]);
      if (lista.length === 1) rebote(P, lista[0], golpe, S);
    },
  };
  return c;
}
