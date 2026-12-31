import { WW } from '../../comun/constantes.js';
import { clamp, mezclar, rnd } from '../../comun/util.js';
import { DIF } from '../../mundos/dificultad.js';
import { CURM, WH, pushOut } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { grupoDe } from '../../mundos/poblacion.js';
import { FLANCOS, FRANCOS, HORDA_VIGILIA, centroVigilia } from '../../mundos/vigilia/defensa.js';
import { spawnMon } from '../grupos.js';
import { enemigosConPacto } from '../pacto.js';
import { svEvt } from '../pasivas.js';
import { apostar, cabeOtroFranco } from './francos.js';
import { cabeOtroDeHorda, pasoApoyos, prepararRefuerzos } from './refuerzos.js';
import { cabeOtroMeteorito } from './meteoritos.js';

// Las oleadas: 'descanso' (se anuncia la que sigue) → 'pelea' → … → 'fin'. Una oleada acaba al limpiarla o al acabarse su
// tiempo; lo que quede vivo se suma a la siguiente. `h.vg.lados`: por dónde ataca la que se pelea o la que sigue.
const ENTRE_COMUNES = 0.35,
  ENTRE_GRANDES = 2.5,
  LEJOS = 1450; // a cuánto del campamento aparecen, si el mapa alcanza

export const oleadasDelMapa = () => CURM.vigilia.oleadas;
const datos = (V) => oleadasDelMapa()[V.ola - 1];
const jugadores = (h) => h.pl.filter((P) => !P.left).length;

export function descansar(V, segundos) {
  V.fase = 'descanso';
  V.t = segundos;
  V.lados = mezclar(CURM.vigilia.flancos).slice(0, oleadasDelMapa()[V.ola].lados);
}
function empezar(h) {
  const V = h.vg,
    C = CURM.vigilia;
  V.ola++;
  const O = datos(V),
    [base, cada] = C.cuantos,
    n = Math.round((base + cada * jugadores(h)) * DIF[h.df | 0].cnt * enemigosConPacto(h) * (1 + C.crece * (V.ola - 1)));
  h.w = O.nivel;
  V.fase = 'pelea';
  V.t = O.dura;
  V.cola = grupoDe(CURM.mon, V.ola - 1, n);
  const jefes = Array.from({ length: O.jefes }, V.bolsas.jefe).map((t) => [t, C.vida.jefe]),
    subjefes = Array.from({ length: O.subjefes }, V.bolsas.subjefe).map((t) => [t, C.vida.subjefe]);
  V.grandes.push(...mezclar([...jefes, ...subjefes]));
  V.porCaer += O.meteoritos;
  V.francos += O.francos;
  prepararRefuerzos(h, jugadores(h));
  const c = centroVigilia();
  svEvt('ko', c.x, c.y, V.ola, O.jefes * 10 + O.subjefes);
}
// Un punto en la orilla del mapa por ese flanco.
function puntoDe(flanco) {
  const c = centroVigilia(),
    k = FLANCOS.indexOf(flanco),
    dx = [0, 1, 0, -1][k],
    dy = [-1, 0, 1, 0][k],
    ancho = rnd(-520, 520);
  return {
    x: clamp(c.x + dx * LEJOS + (dx ? 0 : ancho), 60, WW - 60),
    y: clamp(c.y + dy * LEJOS + (dy ? 0 : ancho), 60, WH - 60),
  };
}
const algunLado = (V) => V.lados[Math.floor(Math.random() * V.lados.length)];
function salir(h, t, vida = 1) {
  const p = puntoDe(algunLado(h.vg));
  spawnMon(t);
  const m = Object.assign(h.mons[h.mons.length - 1], p, { asedia: 1, oleada: 1, ola: 1 });
  // Con más de tres héroes no basta con mandar más: también llegan más fuertes.
  const f = 1 + CURM.vigilia.grupoGrande * Math.max(0, jugadores(h) - 3);
  m.hp *= vida * f;
  m.mh *= vida * f;
  m.dmg *= f;
  pushOut(m, m.r, h.mid);
  return m;
}
const vivos = (h, grandes) => h.mons.filter((m) => m.ola && m.hp > 0 && !!MON[m.t].boss === grandes && !MON[m.t].enjambre).length;
const vivosDeHorda = (h) => h.mons.filter((m) => m.ola && m.hp > 0 && MON[m.t].enjambre).length;
const cabeOtroGrande = (h) => vivos(h, true) < CURM.vigilia.grandesJuntos;

function hacerSalir(h, dt) {
  const V = h.vg;
  V.sale = (V.sale || 0) - dt;
  if (V.cola.length && V.sale <= 0 && vivos(h, false) < CURM.vigilia.juntos) {
    salir(h, V.cola.pop());
    V.sale = ENTRE_COMUNES;
  }
  V.saleHorda = (V.saleHorda || 0) - dt;
  if (V.horda.length && V.saleHorda <= 0 && cabeOtroDeHorda(h, jugadores(h))) {
    const m = salir(h, V.horda.shift());
    if (m.id % HORDA_VIGILIA.asedian) m.asedia = 0;
    V.saleHorda = ENTRE_COMUNES;
  }
  V.saleGrande = (V.saleGrande || 0) - dt;
  if (V.grandes.length && V.saleGrande <= 0 && cabeOtroGrande(h)) {
    const [t, vida] = V.grandes.shift(),
      m = salir(h, t, vida);
    V.saleGrande = ENTRE_GRANDES;
    svEvt('kj', m.x, m.y, Object.keys(MON).indexOf(t), FLANCOS.indexOf(V.lados[0]));
  }
}
// Los francotiradores no cuentan para acabar la oleada: siguen disparando, también en el descanso, hasta que los cazan.
function llegaFranco(h, dt) {
  const V = h.vg;
  V.saleFranco = (V.saleFranco || 0) - dt;
  if (!V.francos || V.saleFranco > 0 || !cabeOtroFranco(h)) return;
  const flanco = algunLado(V);
  spawnMon(V.bolsas.tirador());
  const m = Object.assign(h.mons[h.mons.length - 1], puntoDe(flanco), { oleada: 1 });
  pushOut(m, m.r, h.mid);
  apostar(h, m, flanco);
  V.francos--;
  V.saleFranco = FRANCOS.entre;
}
// Devuelve true cuando se sobrevivió a la última.
export function pasoOleadas(h, dt) {
  const V = h.vg;
  V.t = Math.max(0, V.t - dt);
  if (V.fase === 'descanso') {
    if (V.t <= 0) empezar(h);
    return false;
  }
  hacerSalir(h, dt);
  llegaFranco(h, dt);
  pasoApoyos(h, dt);
  const ultima = V.ola === oleadasDelMapa().length,
    faltaCaer = V.porCaer > 0 && cabeOtroMeteorito(h),
    limpia =
      !V.cola.length &&
      !V.horda.length &&
      !vivosDeHorda(h) &&
      !V.grandes.length &&
      !faltaCaer &&
      !vivos(h, true) &&
      !vivos(h, false);
  // La última no termina hasta que llegaron todos los jefes y meteoritos que le tocan.
  const sobrevivida = V.t <= 0 && (!ultima || (!V.grandes.length && !faltaCaer));
  if (!limpia && !sobrevivida) return false;
  if (ultima) return true;
  descansar(V, CURM.vigilia.descanso);
  svEvt('kf', centroVigilia().x, centroVigilia().y, V.ola);
  return false;
}
export const quedanDeOleada = (h) =>
  h.vg.cola.length + h.vg.horda.length + h.vg.grandes.length + vivosDeHorda(h) + vivos(h, true) + vivos(h, false);
