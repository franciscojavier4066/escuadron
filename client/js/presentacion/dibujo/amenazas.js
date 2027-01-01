import { MON } from '../../dominio/mundos/monstruos.js';
import { alertaDeCazador } from '../../dominio/partida/refuerzos/visibles.js';
import { G, L, MV, idx } from '../partida/estado.js';
import { flechaConTexto } from './flecha-orilla.js';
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
    const p = puntoEnOrilla(m.x, m.y);
    flechaConTexto(p, COLOR, '#fef3c7', `${m.nombre} · ${Math.round(m.d / 20)} m`, 0.75 + 0.2 * Math.sin(t * 5));
  }
}
