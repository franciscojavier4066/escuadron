import { MON } from '../../dominio/mundos/monstruos.js';
import { alertaDeCazador } from '../../dominio/partida/refuerzos/visibles.js';
import { G, L, MV, idx } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { enPantalla, puntoEnOrilla } from './orilla.js';

// Ojo de Cazador: flechas en el borde hacia los jefes y francotiradores que están cerca pero fuera de la pantalla.
const COLOR = '#fbbf24',
  A_LA_VEZ = 2;

function lejanas() {
  const alerta = alertaDeCazador(G.eo?.[idx]);
  if (!alerta) return [];
  // El que ya te apunta tiene su propia flecha roja.
  const apuntan = new Set((G.fr || []).map(([id]) => id));
  return [...MV]
    .filter(([id, v]) => v.hp > 0 && (MON[v.t].boss || MON[v.t].franco) && !apuntan.has(id) && !enPantalla(v.x, v.y))
    .map(([, v]) => ({ x: v.x, y: v.y, nombre: MON[v.t].franco ? 'Francotirador' : 'Jefe', d: Math.hypot(v.x - L.x, v.y - L.y) }))
    .filter((m) => m.d < alerta)
    .sort((a, b) => a.d - b.d)
    .slice(0, A_LA_VEZ);
}
export function dibujarAmenazas(t) {
  if (!L) return;
  for (const m of lejanas()) {
    const p = puntoEnOrilla(m.x, m.y),
      derecha = Math.cos(p.a) > 0;
    cx.save();
    cx.translate(p.x, p.y);
    cx.globalAlpha = 0.75 + 0.2 * Math.sin(t * 5);
    cx.save();
    cx.rotate(p.a);
    cx.fillStyle = COLOR;
    cx.strokeStyle = '#060918';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.moveTo(20, 0);
    cx.lineTo(-4, -11);
    cx.lineTo(2, 0);
    cx.lineTo(-4, 11);
    cx.closePath();
    cx.stroke();
    cx.fill();
    cx.restore();
    cx.font = '700 12px "Chakra Petch",sans-serif';
    cx.textAlign = derecha ? 'right' : 'left';
    cx.lineWidth = 4;
    cx.strokeStyle = '#060918';
    cx.fillStyle = '#fef3c7';
    const texto = `${m.nombre} · ${Math.round(m.d / 20)} m`,
      x = derecha ? -10 : 10,
      y = Math.abs(Math.sin(p.a)) > 0.7 ? (Math.sin(p.a) > 0 ? -16 : 26) : 4;
    cx.strokeText(texto, x, y);
    cx.fillText(texto, x, y);
    cx.restore();
  }
}
