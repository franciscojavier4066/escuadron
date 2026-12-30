import { FCELL, FCOLS } from '../../dominio/mundos/mapa.js';
import { PLANTAS, TOMAR_PLANTA } from '../../dominio/mundos/plantas.js';
import { leerJugador } from '../../dominio/partida/leer-resumen.js';
import { necesitaPlanta, plantasDe } from '../../dominio/partida/plantas.js';
import { plantaImg } from '../graficos/plantas-sprites.js';
import { conResplandor } from './resplandor.js';
import { aLaVista } from './a-la-vista.js';
import { G, L, idx } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { FOG } from '../partida/niebla.js';

// Las plantas de energía y de vida: su dibujo, el círculo que se llena al tomarlas (como el de los cofres) y su punto en el minimapa.
const TAMANO = 60,
  CERCA = TOMAR_PLANTA.cerca,
  LLENA = { energia: 'La energía está llena', vida: 'La vida está llena' };

const descubierta = ({ x, y }) => !!FOG[Math.floor(y / FCELL) * FCOLS + Math.floor(x / FCELL)];
const aSuLado = (l) => !!L && Math.hypot(L.x - l.x, L.y - l.y) < CERCA;
// En Enfrentamiento solo ayuda a quien la toma: `pvt` viaja con valor solo en ese modo.
const alguienLaNecesita = (tipo) => (G.pvt ? [G.pl[idx]] : G.pl).some((st) => st && necesitaPlanta(leerJugador(st), tipo));

function circulo(avance, color) {
  cx.lineWidth = 2;
  cx.strokeStyle = color + '77';
  cx.beginPath();
  cx.arc(0, 0, CERCA, 0, 7);
  cx.stroke();
  if (!avance) return;
  cx.lineWidth = 5;
  cx.strokeStyle = color;
  cx.beginPath();
  cx.arc(0, 0, CERCA, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.min(100, avance)) / 100);
  cx.stroke();
}
function planta(l, t, color) {
  cx.fillStyle = '#00000066';
  cx.beginPath();
  cx.ellipse(0, 22, 24, 7, 0, 0, 7);
  cx.fill();
  const figura = (q) => q.drawImage(plantaImg(l.tipo, l.lista ? 'lista' : 'brote'), -TAMANO / 2, -TAMANO / 2 - 4, TAMANO, TAMANO);
  if (l.lista) {
    conResplandor('planta' + l.tipo, { medio: TAMANO / 2 + 4, brillo: 14 + Math.sin(t * 3 + l.x) * 5, color }, figura);
    return;
  }
  cx.globalAlpha = 0.6;
  cx.imageSmoothingEnabled = false;
  figura(cx);
}
function letrero(texto, color) {
  cx.font = '700 13px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.lineWidth = 3;
  cx.strokeStyle = '#060918';
  cx.strokeText(texto, 0, -42);
  cx.fillStyle = color;
  cx.fillText(texto, 0, -42);
}
export function dibujarPlantas(t) {
  for (const l of plantasDe(G)) {
    if (!descubierta(l) || !aLaVista(l, 100)) continue;
    const junto = aSuLado(l),
      { n, col } = PLANTAS[l.tipo];
    cx.save();
    cx.translate(l.x, l.y);
    if (l.lista) circulo(l.avance, col);
    cx.save();
    planta(l, t, col);
    cx.restore();
    if (l.lista) letrero(!junto ? n : alguienLaNecesita(l.tipo) ? 'Quédate junto a la planta' : LLENA[l.tipo], col);
    else if (junto) letrero('Está creciendo', col);
    cx.restore();
  }
}
export function dibujarPlantasMinimapa(mx, my, s) {
  for (const l of plantasDe(G)) {
    if (!l.lista || !descubierta(l)) continue;
    cx.save();
    cx.translate(mx + l.x * s, my + l.y * s);
    cx.rotate(Math.PI / 4);
    cx.fillStyle = PLANTAS[l.tipo].col;
    cx.fillRect(-2.5, -2.5, 5, 5);
    cx.restore();
  }
}
