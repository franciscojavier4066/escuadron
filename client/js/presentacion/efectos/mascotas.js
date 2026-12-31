import { MASCOTAS } from '../../dominio/mascotas/catalogo.js';
import { toast } from '../comun/toast.js';
import { deHuevo } from '../hud/registro/textos.js';
import { anotar } from '../hud/registro/vista.js';
import { FX, G, TXT, idx } from '../partida/estado.js';
import { mascotaJugador, saltarSobre } from '../partida/mascotas.js';
import { sfx } from '../sonido/efectos.js';
import { bolt, pxb } from './crear.js';
import { PAL } from './paletas.js';

const PALETA = {
  ceniza: PAL.fire,
  peste: PAL.nature,
  glaciar: PAL.ice,
  abismo: PAL.steel,
  tormenta: PAL.storm,
  vacio: PAL.arcane,
  carmesi: PAL.blood,
  vigilia: PAL.gold,
};
const nombre = (quien) => String(G.nm[quien] ?? '').slice(0, 16);

function ataque(x, y, quien) {
  const M = mascotaJugador(quien)?.M;
  if (!M) return;
  saltarSobre(quien, x, y);
  if (M.golpe === 'rayo') bolt(x + 20, y - 200, x, y, M.col, 0.2);
  pxb(x, y, PALETA[M.mundo], 10, 150, 0.4, { dr: 2 });
}
function huevo(x, y, quien, cual) {
  const M = MASCOTAS[cual];
  if (!M) return;
  // También va al registro: al caer el jefe suele salir un logro, que tapa el aviso de arriba.
  const aviso = deHuevo({ mascota: M, jugador: quien === idx ? '' : nombre(quien) || 'un compañero' });
  toast('🥚 ' + aviso.corto, 3.5);
  anotar(aviso);
  if (quien === idx) sfx('lvl');
  TXT.push({ x, y: y - 60, s: 'Huevo de ' + M.n, c: M.col, z: 22, t: 1.8, m: 1.8 });
  FX.push({ k: 'wave', x, y, r: 180, t: 0.7, m: 0.7, pal: PALETA[M.mundo] });
}
function alimento(x, y) {
  toast('🍖 +1 de alimento para mascotas', 1.8);
  sfx('pick');
  pxb(x, y, PAL.gold, 18, 180, 0.6, { dr: 2, up: 30 });
}
// `quien`: su lugar en la partida. Un jefe puede soltar varios huevos: cada quien ve el suyo al final.
export function eventoMascota(k, x, y, quien, cual) {
  if (k === 'aa') ataque(x, y, quien);
  else if (k === 'ah') huevo(x, y, quien, cual);
  else if (k === 'ac') alimento(x, y);
}
