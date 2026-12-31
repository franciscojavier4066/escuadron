import { WW } from '../../dominio/comun/constantes.js';
import { clamp } from '../../dominio/comun/util.js';
import { encerrar } from '../../dominio/mundos/terreno/jaulas.js';
import { AGARRE, enLiso, resbalar } from '../../dominio/mundos/terreno/lisas.js';
import { enFogata, vientoEn } from '../../dominio/mundos/terreno/viento.js';
import { CURM, WH, pushOut } from '../../dominio/mundos/mapa.js';
import { rumboLibre } from '../../dominio/mundos/rodeo.js';
import { nivelDePasiva } from '../../dominio/partida/leer-resumen.js';
import { parteDeEmpuje } from '../../dominio/partida/refuerzos/defensa.js';
import { G, L, idx } from './estado.js';

// Cómo mueve el suelo a mi héroe: hielo liso, charcos, viento y empujones. Los demás jugadores ya llegan movidos.
const FRENO = 7, // qué tan rápido se acaba un empujón
  LLEGO = 18, // en hielo, a esta distancia del destino ya deja de caminar
  SET_COMPLETO = 10; // el set de Hielo entero no resbala en los charcos

function agarre() {
  const charco = (G.hz || []).some(([x, y, r]) => Math.hypot(x - L.x, y - L.y) < r);
  if (charco && !(G.pl[idx][31] >= SET_COMPLETO)) return AGARRE.charco;
  return CURM.liso && enLiso(G.mid, L.x, L.y) ? AGARRE.liso : AGARRE.normal;
}
// Manda a mi héroe a ese punto; si cae dentro de una roca, a su orilla.
export function irA(p) {
  const q = { x: clamp(p.x, 20, WW - 20), y: clamp(p.y, 20, WH - 20) };
  if (!(L.fantasma > 0)) pushOut(q, 16, G.mid);
  L.tx = clamp(q.x, 20, WW - 20);
  L.ty = clamp(q.y, 20, WH - 20);
  L.mv = true;
}
// Camina hacia el destino a `rapidez` px por segundo, o se detiene si es 0.
export function caminar(rapidez, dt) {
  const a = agarre(),
    dx = L.tx - L.x,
    dy = L.ty - L.y,
    d = Math.hypot(dx, dy) || 1e-6,
    [ux, uy] = !rapidez ? [0, 0] : L.fantasma > 0 ? [dx / d, dy / d] : rumboLibre(L, L.tx, L.ty, G.mid),
    vx = ux * rapidez,
    vy = uy * rapidez;
  if (a === AGARRE.normal) {
    L.vx = vx;
    L.vy = vy;
    if (!rapidez) return;
    if (d <= rapidez * dt) {
      L.x = L.tx;
      L.y = L.ty;
      L.mv = false;
      return;
    }
  } else {
    L.vx = resbalar(L.vx || 0, vx, a, dt);
    L.vy = resbalar(L.vy || 0, vy, a, dt);
    if (rapidez && d < LLEGO) L.mv = false;
  }
  L.x += L.vx * dt;
  L.y += L.vy * dt;
}
// Una jaula cerrada no se cruza caminando ni empujado; con el destello sí. `antes`: dónde estaba al empezar el paso.
export function respetarJaula(antes) {
  if (!G.ja?.[3]) return;
  const [x, y, r] = G.ja;
  if (encerrar({ x, y, r }, antes, L)) L.ex = L.ey = 0;
}
// Recorre al héroe `fuerza` píxeles lejos de (x, y); negativa, hacia ahí.
export function recibirEmpujon(x, y, fuerza) {
  const d = Math.hypot(L.x - x, L.y - y) || 1;
  L.ex = ((L.x - x) / d) * fuerza * FRENO;
  L.ey = ((L.y - y) / d) * fuerza * FRENO;
}
export function arrastrar(dt) {
  if (L.ex || L.ey) {
    L.x += L.ex * dt;
    L.y += L.ey * dt;
    const k = Math.exp(-FRENO * dt);
    L.ex = Math.abs(L.ex) > 8 ? L.ex * k : 0;
    L.ey = Math.abs(L.ey) > 8 ? L.ey * k : 0;
  }
  const V = !G.ex && vientoEn(G.mid, G.ht2);
  if (V?.activa && !enFogata(G.mid, L.x, L.y)) {
    const fuerza = CURM.viento.heroe * parteDeEmpuje(nivelDePasiva(G.pl[idx], 'firme'));
    L.x += V.dx * fuerza * dt;
    L.y += V.dy * fuerza * dt;
  }
  L.x = clamp(L.x, 20, WW - 20);
  L.y = clamp(L.y, 20, WH - 20);
}
