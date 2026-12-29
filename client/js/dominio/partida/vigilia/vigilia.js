import { CURM, ZN } from '../../mundos/mapa.js';
import { FLANCOS, centroVigilia } from '../../mundos/vigilia/defensa.js';
import { APOYOS, HORDA, TIRADORES, crearBolsa } from '../../mundos/vigilia/reserva.js';
import { botinMapa } from '../botin-mapa.js';
import { endHost } from '../crear.js';
import { svEvt } from '../pasivas.js';
import { crearEstructuras, infoEstructuras, pasoEstructuras } from './estructuras.js';
import { infoMeteoritos, pasoMeteoritos } from './meteoritos.js';
import { descansar, oleadasDelMapa, pasoOleadas, quedanDeOleada } from './oleadas.js';

// Bastión de la Vigilia. Corre en la PC del anfitrión. `h.vg` guarda las estructuras (E), la oleada, los meteoritos en
// el mapa (mets), los que faltan por caer (porCaer), los francotiradores que faltan por llegar (francos) y las bolsas de donde salen jefes, subjefes y tipos de meteorito.
export function ponerVigilia(h) {
  h.vg = null;
  const C = CURM.vigilia;
  if (!C) return;
  h.gz = ZN - 1; // todo el mapa está abierto
  h.vg = {
    ola: 0,
    E: crearEstructuras(h),
    mets: [],
    cola: [],
    grandes: [],
    porCaer: 0,
    francos: 0,
    horda: [],
    apoyos: 0,
    bolsas: {
      subjefe: crearBolsa(C.subjefes),
      jefe: crearBolsa(C.jefes),
      meteorito: crearBolsa(C.meteoritos),
      horda: crearBolsa(HORDA),
      tirador: crearBolsa(TIRADORES),
      apoyo: crearBolsa(APOYOS),
    },
  };
  descansar(h.vg, C.primero);
}
function ganar(h) {
  const c = centroVigilia();
  h.vg.fase = 'fin';
  h.vg.mets = [];
  // Todo se calma y llega la nave.
  h.mons = h.mons.filter((m) => m.plant || m.gd);
  h.ep = [];
  h.aw = [];
  h.ex = { x: c.x, y: c.y - 330, t: 0, go: 0 };
  svEvt('kv', c.x, c.y);
  botinMapa(h);
}
// Devuelve true si la misión terminó: si cae el campamento se pierde en el acto, aunque los héroes sigan en pie.
export function pasoVigilia(h, live, dt) {
  if (h.vg.fase === 'fin') return false;
  pasoEstructuras(h, live, dt);
  if (h.vg.E[0].hp <= 0) {
    endHost(0);
    return true;
  }
  pasoMeteoritos(h, live, dt);
  if (pasoOleadas(h, dt)) ganar(h);
  return false;
}
const FASES = ['descanso', 'pelea', 'fin'];
// Lo que ve la pantalla, corto para no inflar los mensajes: [oleada, fase, segundos, enemigos que quedan, flancos (un bit
// por cada uno de FLANCOS), estructuras, meteoritos]. Lo lee partida/vigilia/leer.js.
export function infoVigilia(h) {
  const V = h.vg;
  if (!V) return null;
  return [
    V.ola,
    FASES.indexOf(V.fase),
    Math.ceil(V.t),
    V.fase === 'pelea' ? Math.min(quedanDeOleada(h), 999) : 0,
    V.lados.reduce((a, f) => a | (1 << FLANCOS.indexOf(f)), 0),
    infoEstructuras(h),
    infoMeteoritos(h),
  ];
}
export const totalOleadas = () => (CURM.vigilia ? oleadasDelMapa().length : 0);
