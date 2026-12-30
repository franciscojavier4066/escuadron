import { KITS, TECLAS } from '../../../dominio/heroes/kits/index.js';
import { leerLance } from '../../../dominio/partida/habilidades/avisar.js';
import { G, L, LANZA, idx } from '../../partida/estado.js';
import { luego } from '../agenda.js';
import brannor from './brannor.js';
import { contexto } from './contexto.js';
import egida from './egida.js';
import gorrak from './gorrak.js';
import kael from './kael.js';
import lumen from './lumen.js';
import pira from './pira.js';
import rhea from './rhea.js';
import sable from './sable.js';
import { suceso } from './sucesos.js';
import tempo from './tempo.js';
import voltra from './voltra.js';

const EFECTOS = {
  luchador: brannor,
  kael,
  tanque: egida,
  gorrak,
  soporte: lumen,
  tempo,
  tirador: rhea,
  sable,
  mago: pira,
  voltra,
};
// Lo propio de algunas durante la anticipación, además de la fuerza que se junta en el héroe.
const ANTES = {
  magoq: (c) => c.poner({ k: 'caida', x: c.x, y: c.y, r: 24, t: c.kit.prep }),
  sablew: (c) => c.poner({ k: 'mina', x: c.x, y: c.y, t: c.kit.prep }),
  sabler: (c) => c.poner({ k: 'mira', ...c.aqui(), pi: c.i, len: c.kit.largo, t: c.kit.prep }),
  tempor: (c) => c.poner({ k: 'clock', x: c.x, y: c.y, r: c.kit.radio * c.grande, t: c.kit.prep }),
};
// Un piloto lanza una habilidad: pose y anticipación ahora, y su efecto cuando le toca.
export function lanzar(i, k, { x, y, tx, ty }) {
  const c = contexto(i, k, { x, y, tx, ty }),
    { prep } = c.kit;
  LANZA[i] = { desde: performance.now() / 1000, prep };
  c.poner({ k: 'carga', ...c.aqui(), pi: i, r: k === 'r' ? 62 : 42, t: prep });
  ANTES[c.rl + k]?.(c);
  if (G.ru?.[i] === 2) luego(prep, () => c.poner({ k: 'wave', ...c.aqui(), r: 140, t: 0.4 })); // runa Eco
  luego(prep + c.vuelo, () => {
    if (G && !G.pl[i]?.[6]) EFECTOS[c.rl][k](c);
  });
}
// Avisos del anfitrión ('z…'): traen solo quién, qué habilidad y su vector; el resto sale del catálogo.
export function eventoHabilidad(tipo, x, y, a, b) {
  if (tipo === 'zc') {
    if (!L || !(a & (1 << idx))) return;
    // Acelerar no se devuelve segundos a sí misma.
    for (const k of TECLAS) if (L.cds[k] > 0 && !(G.rl[idx] === 'tempo' && k === 'e')) L.cds[k] -= b / 10;
    return;
  }
  const { i, k, suceso: paso } = leerLance(tipo);
  if (!KITS[G.rl[i]]?.[k]) return;
  if (paso) suceso(i, k, x, y, a, b);
  // La propia ya salió al pulsarla.
  else if (i !== idx) lanzar(i, k, { x, y, tx: a, ty: b });
}
