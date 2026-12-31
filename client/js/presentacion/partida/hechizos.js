import { HECHIZO, HECHIZOS, LUGARES } from '../../dominio/hechizos/catalogo.js';
import { me } from '../../datos/sala.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { mode } from '../comun/modo.js';
import { toast } from '../comun/toast.js';
import { sfx } from '../sonido/efectos.js';
import { jump, pushAct } from './acciones.js';
import { mouseWorld } from './apuntar.js';
import { kbPt, sinCursor } from './controles.js';
import { G, L, MV, PV, enPausa, idx, introLock } from './estado.js';

// Los que lleva a esta misión, en el orden de LUGARES. El tutorial enseña el Destello, así que ahí siempre va en D.
export const hechizosQueLleva = (enTutorial) =>
  enTutorial ? ['destello', ''] : LUGARES.map((_, i) => HECHIZOS[me.hch[i]]?.id || '');

const NECESITA = {
  aplastar: 'No hay un monstruo cerca para Aplastar',
  extenuacion: 'No hay un enemigo cerca para Extenuación',
};
function hayBlanco({ id, alcance }) {
  const cerca = (v) => Math.hypot(v.x - L.x, v.y - L.y) < alcance;
  if ([...MV.values()].some((v) => !v.fl && cerca(v))) return true;
  return id === 'extenuacion' && !!CURM.pvp && G.ps.some((p, i) => i !== idx && !G.pl[i][6] && PV.get(p) && cerca(PV.get(p)));
}
// `k`: la tecla, d o f. `blanco`: a dónde va; sin él, hacia el cursor o al más cercano si juega sin cursor.
export function usarHechizo(k, blanco) {
  if (mode !== 'game' || !G || !L) return;
  const A = HECHIZO[L.hech[LUGARES.indexOf(k)]];
  if (!A) return toast('Este espacio está cerrado: ábrelo en la sección Héroe del menú', 2);
  if (A.id === 'destello') return jump();
  const st = G.pl[idx];
  if (G.st !== 'play' || enPausa() || introLock() || st[6] || st[14] & 4096 || L.hcd[A.id] > 0) return;
  if (NECESITA[A.id] && !hayBlanco(A)) return toast(NECESITA[A.id], 1.4);
  const w = blanco || (sinCursor() ? kbPt() : mouseWorld());
  L.hcd[A.id] = A.cd;
  if (A.id === 'fantasmal') L.fantasma = A.dura;
  pushAct('h' + k, w.x, w.y);
  sfx('ab');
}
// La barra espaciadora también da el Destello, si lo lleva.
export function usarDestello() {
  if (L?.hech.includes('destello')) jump();
}
export function pasoHechizos(dt) {
  for (const id in L.hcd) L.hcd[id] -= dt;
  if (L.fantasma > 0) L.fantasma -= dt;
}
