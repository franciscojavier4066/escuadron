import { PLANTAS, TIPOS_DE_PLANTA } from '../../dominio/mundos/plantas.js';
import { leerJugador } from '../../dominio/partida/leer-resumen.js';
import { toast } from '../comun/toast.js';
import { FX, G, TXT, idx } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

const porciento = (v) => Math.round(v * 100) + ' %';
const ASPECTO = {
  energia: { pal: PAL.ice, texto: '⚡ Energía' },
  vida: { pal: PAL.nature, texto: '✚ Vida' },
};
function loQueRecibio(tipo, yo, laTomo) {
  const { energia, vida, vidaQuien = vida } = PLANTAS[tipo];
  if (tipo === 'energia' && yo.energiaMax > 0) return `⚡ +${porciento(energia)} de energía`;
  return `✚ +${porciento(laTomo ? vidaQuien : vida)} de vida`;
}
// Alguien tomó una planta. Cada quien ve lo que recibió. `quien`: su lugar en la partida; `t`: el tipo de planta.
export function eventoPlanta(x, y, quien, t) {
  const tipo = TIPOS_DE_PLANTA[t] || 'energia',
    { pal, texto } = ASPECTO[tipo];
  FX.push({ k: 'wave', x, y, r: 200, t: 0.6, m: 0.6, pal });
  pxb(x, y, pal, 28, 220, 0.8, { dr: 2, up: 40 });
  TXT.push({ x, y: y - 50, s: texto, c: PLANTAS[tipo].col, z: 20, t: 1.4, m: 1.4 });
  const yo = G.pl[idx] && leerJugador(G.pl[idx]);
  if (!yo || yo.caido || (G.pvt && quien !== idx)) return;
  sfx('pick');
  toast(loQueRecibio(tipo, yo, quien === idx), 1.8);
}
