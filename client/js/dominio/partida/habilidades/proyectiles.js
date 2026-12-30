import { tocaRoca } from '../../mundos/obstaculos.js';
import { H } from '../estado.js';
import { avisarSuceso } from './avisar.js';
import { crearLance } from './lance.js';
import { muroEntre, zonas } from './zonas.js';

// Lo que las habilidades le hacen a los proyectiles enemigos: frenarlos, borrarlos, desviarlos o devolverlos.
const dentro = (p, z) => Math.hypot(p.x - z.x, p.y - z.y) < z.radio;

// A qué velocidad va: 0 congelado, 1 normal.
export function ritmoDeProyectil(p) {
  let ritmo = 1;
  for (const z of zonas()) if (z.ritmo != null && !p.refl && dentro(p, z)) ritmo = Math.min(ritmo, z.ritmo);
  return ritmo;
}
const deFrente = (P, p, { radio, arco }) => {
  if (Math.hypot(p.x - P.x, p.y - P.y) > radio || p.vx * (P.x - p.x) + p.vy * (P.y - p.y) <= 0) return false;
  const da = Math.atan2(p.y - P.y, p.x - P.x) - (P.mira || 0);
  return Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < arco;
};
function devolver(P, p) {
  const c = crearLance({ P, k: 'w', a: 0, x: P.x, y: P.y });
  avisarSuceso(P, 'w', p.x, p.y);
  if (p.bala) {
    // La del francotirador va demasiado rápido para verla volver: le llega de una vez.
    if (p.de?.hp > 0) c.danar([p.de]);
    p.t = 0;
    return;
  }
  Object.assign(p, { refl: c, vx: -p.vx * 1.4, vy: -p.vy * 1.4, t: 1.4, alDar: null, est: null, charco: 0 });
}
// Se llama en cada pedacito de su camino, desde (x, y). Devuelve true si ya no sigue como iba.
export function interceptar(h, p, x, y, live) {
  if (p.refl) {
    if (tocaRoca(p.x, p.y, 0, h.mid)) p.t = 0;
    const m = p.refl.enemigos().find((q) => Math.hypot(q.x - p.x, q.y - p.y) < q.r + 12);
    if (m) {
      p.refl.danar([m]);
      p.t = 0;
    }
    return true;
  }
  const guardia = live.find((P) => P.bf.reso > 0 && !P.j && deFrente(P, p, P.guardia));
  if (guardia) {
    devolver(guardia, p);
    return true;
  }
  if (!H.zonas?.length) return false;
  if (muroEntre(x, y, p.x, p.y)) {
    p.t = 0;
    return true;
  }
  const humo = !p.desviado && zonas().find((z) => z.humo && dentro(p, z));
  if (humo) {
    p.desviado = 1;
    const giro = (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random()),
      [c, s] = [Math.cos(giro), Math.sin(giro)];
    [p.vx, p.vy] = [p.vx * c - p.vy * s, p.vx * s + p.vy * c];
  }
  return false;
}
