import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { mode } from '../comun/modo.js';
import { tactil } from '../comun/tactil.js';
import { autoActivo, habilidadesAuto } from '../partida/automatico.js';
import { kbMode } from '../partida/controles.js';
import { G, L, idx } from '../partida/estado.js';
import { SABE_TODO, aprender, leerSabe, vistaAyuda } from './ayuda-viewmodel.js';

// Mira lo que hace el jugador en la misión y guarda en su perfil lo que ya sabe (prof.sabe).
const GRUPOS_VISTOS = 3; // con estos grupos encontrados ya entendió la flecha
let abierta = false,
  mision = null; // { mid, x, y, recorrido, rangos }

const total = (rangos) => rangos.reduce((a, b) => a + b, 0);
function observar(rangos) {
  if (mision?.mid !== G.mid) mision = { mid: G.mid, x: L.x, y: L.y, recorrido: 0, rangos: total(rangos) };
  if (L.mv) mision.recorrido += Math.hypot(L.x - mision.x, L.y - mision.y);
  const subidas = Math.max(0, total(rangos) - mision.rangos);
  Object.assign(mision, { x: L.x, y: L.y, rangos: total(rangos) });
  return {
    recorrido: mision.recorrido,
    ataco: L.cds.b > 0,
    uso: ['q', 'w', 'e', 'r'].some((k) => L.cds[k] > 0),
    avanzo: (!G.vg && G.gz > 0) || G.zp?.[0] >= GRUPOS_VISTOS,
    subidas,
  };
}
function guardar(sabe) {
  if (JSON.stringify(sabe) === JSON.stringify(leerSabe(prof))) return;
  prof.sabe = sabe;
  saveProf();
}
// El tutorial no enseña a avanzar por el mapa: eso se aprende en la primera misión.
export const darPorSabido = () => guardar({ ...SABE_TODO, avanzar: leerSabe(prof).avanzar });

export function ayudaDeMision() {
  const st = G.pl[idx],
    rangos = st[24] || [0, 0, 0, 0];
  if (st[6] || G.st !== 'play') return null;
  guardar(aprender(leerSabe(prof), observar(rangos)));
  return vistaAyuda({
    sabe: leerSabe(prof),
    abierta,
    teclado: kbMode(),
    tactil: tactil(),
    auto: autoActivo(),
    autoh: habilidadesAuto(),
    nivel: st[2],
    rangos,
    segundos: G.ht2,
    hayFlecha: !!G.rb,
  });
}
export function alternarAyuda() {
  if (mode === 'game' && G && !G.tu) abierta = !abierta;
}
