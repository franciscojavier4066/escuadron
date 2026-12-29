import { FCELL, FCOLS } from '../../dominio/mundos/mapa.js';
import { PLANTA_ENERGIA } from '../../dominio/mundos/plantas-energia.js';
import { leerJugador } from '../../dominio/partida/leer-resumen.js';
import { necesitaPlanta, plantasEnergia } from '../../dominio/partida/planta-energia.js';
import { plantaEnergiaImg } from '../graficos/planta-energia-sprites.js';
import { G, L, idx } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { FOG } from '../partida/niebla.js';

// Las plantas de energía: su dibujo, el círculo que se llena al tomarlas (como el de los cofres) y su punto en el minimapa.
const TAMANO = 60,
  { col: COLOR, cerca: CERCA, n: NOMBRE } = PLANTA_ENERGIA;

const descubierta = ({ x, y }) => !!FOG[Math.floor(y / FCELL) * FCOLS + Math.floor(x / FCELL)];
const aSuLado = (l) => !!L && Math.hypot(L.x - l.x, L.y - l.y) < CERCA;
// En Enfrentamiento solo recarga a quien la toma: `pvt` viaja con valor solo en ese modo.
const alguienLaNecesita = () => (G.pvt ? [G.pl[idx]] : G.pl).some((st) => st && necesitaPlanta(leerJugador(st)));

function circulo(avance) {
  cx.lineWidth = 2;
  cx.strokeStyle = COLOR + '77';
  cx.beginPath();
  cx.arc(0, 0, CERCA, 0, 7);
  cx.stroke();
  if (!avance) return;
  cx.lineWidth = 5;
  cx.strokeStyle = COLOR;
  cx.beginPath();
  cx.arc(0, 0, CERCA, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.min(100, avance)) / 100);
  cx.stroke();
}
function planta(l, t) {
  cx.fillStyle = '#00000066';
  cx.beginPath();
  cx.ellipse(0, 22, 24, 7, 0, 0, 7);
  cx.fill();
  if (l.lista) {
    cx.shadowColor = COLOR;
    cx.shadowBlur = 14 + Math.sin(t * 3 + l.x) * 5;
  } else cx.globalAlpha = 0.6;
  cx.imageSmoothingEnabled = false;
  cx.drawImage(plantaEnergiaImg(l.lista ? 'lista' : 'brote'), -TAMANO / 2, -TAMANO / 2 - 4, TAMANO, TAMANO);
}
function letrero(texto) {
  cx.font = '700 13px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.lineWidth = 3;
  cx.strokeStyle = '#060918';
  cx.strokeText(texto, 0, -42);
  cx.fillStyle = COLOR;
  cx.fillText(texto, 0, -42);
}
export function dibujarPlantasEnergia(t) {
  for (const l of plantasEnergia(G)) {
    if (!descubierta(l)) continue;
    const junto = aSuLado(l);
    cx.save();
    cx.translate(l.x, l.y);
    if (l.lista) circulo(l.avance);
    cx.save();
    planta(l, t);
    cx.restore();
    if (l.lista) letrero(!junto ? NOMBRE : alguienLaNecesita() ? 'Quédate junto a la planta' : 'La energía está llena');
    else if (junto) letrero('Está creciendo');
    cx.restore();
  }
}
export function dibujarPlantasEnergiaMinimapa(mx, my, s) {
  for (const l of plantasEnergia(G)) {
    if (!l.lista || !descubierta(l)) continue;
    cx.save();
    cx.translate(mx + l.x * s, my + l.y * s);
    cx.rotate(Math.PI / 4);
    cx.fillStyle = COLOR;
    cx.fillRect(-2.5, -2.5, 5, 5);
    cx.restore();
  }
}
