import { segmentoDe } from '../../../dominio/objetos/segmentos.js';
import { pOut, pxGrid } from '../pixel.js';
import { dibujarArmaPropia } from './arma-propia.js';
import { dibujarCabeza } from './cabeza.js';
import { dibujarBrazos, dibujarCapaPropia, dibujarPiernas, dibujarTorso } from './cuerpo.js';
import { ARMAS, POSE_ARMA } from './equipo/armas.js';
import { ARMADURAS, dibujarArmadura, dibujarHombreras } from './equipo/armaduras.js';
import { BOTAS } from './equipo/botas.js';
import { CAPAS, dibujarBroche, dibujarCapa } from './equipo/capas.js';
import { CASCOS } from './equipo/cascos.js';
import { CINTURONES } from './equipo/cinturones.js';
import { GUANTES } from './equipo/guantes.js';
import { MANOS } from './equipo/manos.js';
import { ribete } from './equipo/ribete.js';
import { FIGURA } from './figuras.js';

export const LADO = 28; // la figura mide 28 × 28 píxeles
export const POSES = ['quieto', 'pasoA', 'pasoB', 'ataque', 'prepara', 'sinArma'];
const POSE_PROPIA = { axe: 'golpe', sword: 'golpe', shield: 'golpe', rock: 'golpe', rifle: 'disparo', sniper: 'disparo' };
// Cuánto se mueve el arma al preparar y al dar el golpe: [dx, dy].
const MOVIMIENTO = {
  golpe: { prepara: [-1, -2], ataque: [2, 2] },
  disparo: { prepara: [0, 0], ataque: [-1, 0] },
  magia: { prepara: [0, 0], ataque: [1, -1] },
};
const PASO = { pasoA: 1, pasoB: 2 };
const MANO_DERECHA = [18, 16],
  MANO_IZQUIERDA = [3, 10]; // esquina de lo que lleva en la otra mano

// Qué lleva en cada mano. Quien nace con escudo lo pasa a la izquierda cuando se equipa un arma.
function repartirManos(h, { arma, mano }) {
  const naceConEscudo = h.w === 'shield';
  if (naceConEscudo && !arma && mano && segmentoDe(mano.id) === 'escudo') return { derecha: { escudo: mano }, izquierda: null };
  return {
    derecha: arma ? { arma } : { propia: true },
    izquierda: mano ?? (naceConEscudo && arma ? { propio: true } : null),
  };
}
function dibujarDerecha(g, h, pose, { arma, escudo }) {
  const tipo = arma ? POSE_ARMA[arma.id] : (POSE_PROPIA[h.w] ?? 'magia'),
    [dx, dy] = MOVIMIENTO[tipo][pose] ?? [0, 0],
    [hx, hy] = [MANO_DERECHA[0] + dx, MANO_DERECHA[1] + dy],
    ataca = pose === 'ataque';
  if (arma) ARMAS[arma.id](g, { hx, hy, ataca, borde: ribete(arma) });
  else if (escudo) MANOS[escudo.id](g, { x: hx, y: hy - 8, borde: ribete(escudo) });
  else dibujarArmaPropia(g, h, { atk: ataca }, hx, hy);
}

// Figura completa, de atrás hacia adelante: el héroe con lo que lleva puesto (ver dominio/objetos/aspecto.js).
export function componerHeroe(id, pose = 'quieto', aspecto = {}) {
  const h = FIGURA[id],
    g = pxGrid(LADO),
    f = { leg: PASO[pose] },
    { capa, botas, armadura, cinturon, guantes, casco } = aspecto,
    manos = repartirManos(h, aspecto);
  if (capa) dibujarCapa(g, CAPAS[capa.id], pose, ribete(capa));
  dibujarPiernas(g, h, f);
  dibujarTorso(g, h, f);
  if (botas) BOTAS[botas.id](g, { f, tunica: !!h.robe, borde: ribete(botas) });
  if (armadura) dibujarArmadura(g, ARMADURAS[armadura.id], ribete(armadura));
  if (cinturon) CINTURONES[cinturon.id](g, { borde: ribete(cinturon) });
  dibujarBrazos(g, h);
  if (armadura) dibujarHombreras(g, ARMADURAS[armadura.id], ribete(armadura));
  if (guantes) GUANTES[guantes.id](g, { borde: ribete(guantes) });
  dibujarCabeza(g, h, !!casco);
  if (casco) CASCOS[casco.id](g, { borde: ribete(casco) });
  if (capa) dibujarBroche(g, CAPAS[capa.id], ribete(capa));
  else dibujarCapaPropia(g, h);
  if (manos.izquierda) {
    const [x, y] = MANO_IZQUIERDA;
    if (manos.izquierda.propio) dibujarArmaPropia(g, h, {}, x, y + 7);
    else MANOS[manos.izquierda.id](g, { x, y, borde: ribete(manos.izquierda) });
  }
  if (pose !== 'sinArma') dibujarDerecha(g, h, pose, manos.derecha);
  return pOut(g);
}
