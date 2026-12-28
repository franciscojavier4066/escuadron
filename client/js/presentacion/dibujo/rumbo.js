import { RUMBOS } from '../../dominio/partida/rumbo.js';
import { tactil } from '../comun/tactil.js';
import { G, L, idx } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';

// Flecha junto a tu héroe hacia lo que sigue en la misión. `G.rb` = [índice en RUMBOS, x, y].
const ESTILO = {
  explorar: ['Enemigos', '#ffd166'],
  subjefe: ['Subjefe', '#ff7a1a'],
  jefe: ['¡Jefe!', '#ff5a5f'],
  nave: ['Nave', '#4ade80'],
  subir: ['Sube', '#ffd166'],
  semilla: ['Semilla', '#a3e635'],
  fisura: ['Fisura', '#c084fc'],
};
const DISTANCIA = 130,
  DISTANCIA_TACTIL = 88, // en un celular, más cerca para que no quede bajo la ayuda
  CERCA = 280; // más cerca ya se ve en pantalla

function rumbo() {
  const [i, x, y] = G?.rb || [],
    [nombre, color] = ESTILO[RUMBOS[i]] || [];
  return nombre ? { x, y, nombre, color } : null;
}
// Si tú o un compañero cayó, lo primero es revivir: esa flecha ya existe.
const alguienCaido = () => G.pl.some((st) => st[6] && !st[15]);

export function dibujarRumbo(t) {
  const r = rumbo();
  if (!r || !L || !G.pl[idx] || alguienCaido()) return;
  const dx = r.x - L.x,
    dy = r.y - L.y;
  if (Math.hypot(dx, dy) < CERCA) return;
  const a = Math.atan2(dy, dx),
    d = (tactil() ? DISTANCIA_TACTIL : DISTANCIA) + Math.sin(t * 5) * 7;
  cx.save();
  cx.translate(L.x + Math.cos(a) * d, L.y + Math.sin(a) * d);
  cx.fillStyle = r.color;
  cx.strokeStyle = '#060918';
  cx.lineJoin = 'round';
  cx.save();
  cx.rotate(a);
  cx.lineWidth = 5;
  cx.beginPath();
  cx.moveTo(30, 0);
  cx.lineTo(-14, -21);
  cx.lineTo(-4, 0);
  cx.lineTo(-14, 21);
  cx.closePath();
  cx.stroke();
  cx.fill();
  cx.restore();
  cx.font = '700 17px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.lineWidth = 4;
  // El nombre va del lado de afuera, para no quedar sobre el héroe.
  const tx = Math.cos(a) * 62,
    ty = Math.sin(a) * 44 + 6;
  cx.strokeText(r.nombre, tx, ty);
  cx.fillText(r.nombre, tx, ty);
  cx.restore();
}
export function dibujarRumboMinimapa(mx, my, s, t) {
  const r = rumbo();
  if (!r) return;
  cx.strokeStyle = r.color;
  cx.lineWidth = 2;
  cx.beginPath();
  cx.arc(mx + r.x * s, my + r.y * s, 4 + 4 * ((t * 1.2) % 1), 0, 7);
  cx.stroke();
}
