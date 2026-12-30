import { WW } from '../comun/constantes.js';
import { FRANCO, efectoDe, varianteDe, zonasDeFrancos } from '../mundos/francotiradores.js';
import { CURM, WH, ZH, ZN, gateY, pushOut } from '../mundos/mapa.js';
import { MON } from '../mundos/monstruos.js';
import { hastaRoca, tapado } from '../mundos/obstaculos.js';
import { buscarPuesto, puestoTras } from '../mundos/puestos-de-tiro.js';
import { addCold, addFire, addPoison, descargar, romperEscudos } from './estados-alterados.js';
import { muroEntre } from './habilidades/zonas.js';
import { nivelDeZona, spawnMon } from './grupos.js';
import { svEvt } from './pasivas.js';
import { avanzar } from './saltos.js';
import { balaASitio, esEstructura, estructuraATiro, puestoDeSitio } from './vigilia/francos.js';

// El francotirador camina a su puesto (MOVE), apunta con el láser (AIM), dispara (FIRE) y cambia de lugar mientras
// recarga (REPOSITION). Al primer héroe que ve lo persigue (`caza`) hasta que uno de los dos caiga. Corre en la PC del anfitrión; los demás ven lo que arma `infoFrancos`.
export const ESTADO = { MOVE: 'MOVE', AIM: 'AIM', FIRE: 'FIRE', REPOSITION: 'REPOSITION' };
const SIN_TIRO = 2.5; // segundos sin poder ver al héroe que tiene cerca antes de buscar otro puesto

export const esFranco = (m) => !!MON[m.t].franco;
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const segun = (h, lista) => lista[h.df | 0];
const francos = (h) => h.mons.filter((m) => esFranco(m) && m.hp > 0);
// Los de una zona a la que todavía no se puede pasar esperan quietos, y no viajan por la red.
export const dormido = (h, m) => esFranco(m) && m.zona > h.gz;
// En el Bastión de la Vigilia llegan con las oleadas (vigilia/francos.js) y no se reparten por el mapa.
export const hayFrancos = (h) => !CURM.pvp && !CURM.vigilia && !h.tt;

const EFECTO = {
  fuego: (P) => addFire(P),
  hielo: (P) => addCold(P),
  veneno: (P) => addPoison(P),
  descarga: (P) => descargar(P, 0.35),
  'sin-escudo': (P) => romperEscudos(P),
};

function cambiar(m, estado, t = 0) {
  m.estado = estado;
  m.et = t;
  // Con el rifle al hombro se dibuja con otra postura.
  m.ph2 = estado === ESTADO.AIM || estado === ESTADO.FIRE ? 1 : 0;
}
function poner(h, zona, lado, ocupados) {
  const p = buscarPuesto({ zona, lado, mid: h.mid, ocupados }) || { x: WW / 2 + lado * 700, y: WH - (zona + 0.5) * ZH },
    antes = h.w;
  h.w = nivelDeZona(zona);
  spawnMon(varianteDe(CURM).t);
  h.w = antes;
  const m = h.mons[h.mons.length - 1];
  Object.assign(m, { x: p.x, y: p.y, zona, lado, puesto: p });
  pushOut(m, m.r, h.mid);
  cambiar(m, ESTADO.MOVE);
  return m;
}
export function pasoFrancotiradores(h) {
  if (!hayFrancos(h)) return;
  if (h.ex) {
    // Con el jefe vencido se retiran: la nave queda en paz.
    h.mons = h.mons.filter((m) => !esFranco(m));
    return;
  }
  // Una sola vez por mapa: los que caen no vuelven. `mid` cambia al entrar a la Catacumba, que es otro mapa.
  if (h.conFrancos === h.mid) return;
  h.conFrancos = h.mid;
  zonasDeFrancos(ZN).reduce((puestos, zona, i) => [...puestos, poner(h, zona, i % 2 ? 1 : -1, puestos)], []);
}

const alAlcance = (m, P) => !P.dead && !P.left && !P.bd && lejos(m, P) < FRANCO.alcance;
// A quién le puede dar: al que persigue o, si no persigue a nadie, al más cercano. Provocar manda, como con los demás enemigos.
function blanco(h, m, live) {
  const ve = (P) => alAlcance(m, P) && !tapado(m.x, m.y, P.x, P.y, h.mid) && !muroEntre(m.x, m.y, P.x, P.y);
  if (m.taunt > 0 && m.tp && ve(m.tp)) return m.tp;
  if (m.caza) return ve(m.caza) ? m.caza : null;
  const P = live.filter(ve).reduce((a, Q) => (!a || lejos(m, Q) < lejos(m, a) ? Q : a), null);
  return P || (m.sitio ? estructuraATiro(h, m) : null);
}
function buscarOtro(h, m) {
  if (m.sitio) {
    m.puesto = puestoDeSitio(h, m);
    return;
  }
  const ocupados = francos(h)
    .filter((q) => q !== m)
    .map((q) => q.puesto);
  if (m.caza) {
    // Si no hay dónde pararse con tiro limpio, va derecho hacia él.
    m.puesto = puestoTras({ presa: m.caza, desde: m, mid: h.mid, arriba: Math.max(0, gateY(h.gz)), ocupados }) || {
      x: m.caza.x,
      y: m.caza.y,
    };
    return;
  }
  m.puesto =
    buscarPuesto({ zona: m.zona, lado: m.lado, mid: h.mid, ocupados, desde: { x: m.x, y: m.y, min: 220, max: 650 } }) || m.puesto;
}
function caminar(h, m, dt) {
  const P = m.caza;
  // Oculto (`bd`) no sabe dónde está: lo espera donde lo vio.
  if (P && !P.bd && lejos(m.puesto, P) > FRANCO.pierde) buscarOtro(h, m);
  if (lejos(m, m.puesto) < 12) return true;
  const v = P && lejos(m, P) > FRANCO.pierde ? FRANCO.carrera : m.sp;
  avanzar(h, m, m.puesto.x, m.puesto.y, v * (m.slow > 0 ? 0.5 : 1), dt);
  return false;
}
function disparar(h, m) {
  const c = Math.cos(m.ta),
    s = Math.sin(m.ta),
    sitio = esEstructura(m.presa) ? balaASitio(m, m.presa) : null,
    largo = sitio?.largo ?? hastaRoca(m.x, m.y, m.ta, FRANCO.tiro, h.mid);
  h.ep.push({
    x: m.x,
    y: m.y,
    vx: c * FRANCO.bala,
    vy: s * FRANCO.bala,
    t: (sitio?.vuelo ?? largo) / FRANCO.bala,
    dmg: sitio?.dmg ?? m.dmg,
    est: sitio?.est,
    tope: FRANCO.tope,
    fis: 1,
    el: 0,
    de: m,
    bala: 1, // la pantalla la dibuja con el evento: va muy rápido para seguirla por la red
    alDar: EFECTO[efectoDe(m.t)],
  });
  svEvt('rf', m.x, m.y, m.ta * 100, largo);
}

const TURNO = {
  [ESTADO.MOVE](h, m, live, dt) {
    m.et += dt;
    const llego = caminar(h, m, dt);
    // Quien ya persigue a alguien no espera a llegar: apunta en cuanto lo tiene a tiro.
    if (!llego && !m.caza && m.et < FRANCO.camino) return;
    const P = blanco(h, m, live);
    if (P) {
      m.presa = P;
      if (!m.sitio) m.caza ||= P; // el que sitia no se mueve de su flanco
      m.ta = Math.atan2(P.y - m.y, P.x - m.x);
      m.ciego = 0;
      cambiar(m, ESTADO.AIM);
      return;
    }
    m.ciego = (m.caza ? [m.caza] : live).some((Q) => alAlcance(m, Q)) ? (m.ciego || 0) + dt : 0;
    if (m.ciego < SIN_TIRO) return;
    m.ciego = 0;
    m.et = 0;
    buscarOtro(h, m);
  },
  [ESTADO.AIM](h, m, live, dt) {
    const P = m.presa,
      dura = segun(h, FRANCO.apunta);
    if (P.dead || P.left || P.bd || (esEstructura(P) && P.hp <= 0)) {
      cambiar(m, ESTADO.MOVE);
      return;
    }
    m.et += dt;
    if (m.et < dura * FRANCO.fija) m.ta = Math.atan2(P.y - m.y, P.x - m.x);
    if (m.et < dura) return;
    disparar(h, m);
    cambiar(m, ESTADO.FIRE);
  },
  [ESTADO.FIRE](h, m, live, dt) {
    m.et += dt;
    if (m.et < FRANCO.retroceso) return;
    buscarOtro(h, m);
    cambiar(m, ESTADO.REPOSITION);
  },
  [ESTADO.REPOSITION](h, m, live, dt) {
    m.et += dt;
    caminar(h, m, dt);
    if (m.et >= segun(h, FRANCO.espera)) cambiar(m, ESTADO.MOVE);
  },
};
// Turno de un francotirador. Aturdirlo mientras apunta le corta el disparo.
export function turnoFranco(h, m, live, dt) {
  if (dormido(h, m) || h.t < FRANCO.inicio) return;
  if (m.stun > 0) {
    if (m.estado === ESTADO.AIM) {
      buscarOtro(h, m);
      cambiar(m, ESTADO.REPOSITION);
    }
    return;
  }
  if (m.caza && (m.caza.dead || m.caza.left)) m.caza = null;
  TURNO[m.estado](h, m, live, dt);
}

// Lo que ve la pantalla de cada uno con el rifle al hombro: [id, x, y, ángulo ×100, carga, a quién le apunta].
// `carga`: de 0 a 100 mientras apunta y de 101 a 200 durante el retroceso.
export function infoFrancos(h) {
  const L = francos(h)
    .filter((m) => m.estado === ESTADO.AIM || m.estado === ESTADO.FIRE)
    .map((m) => [
      m.id,
      Math.round(m.x),
      Math.round(m.y),
      Math.round(m.ta * 100),
      m.estado === ESTADO.AIM
        ? Math.min(100, Math.floor((m.et / segun(h, FRANCO.apunta)) * 100))
        : Math.max(101, Math.min(200, 100 + Math.round((m.et / FRANCO.retroceso) * 100))),
      h.pl.indexOf(m.presa),
    ]);
  return L.length ? L : null;
}
