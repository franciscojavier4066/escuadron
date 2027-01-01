import { ITEM } from '../../../dominio/objetos/catalogo.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { COSTO_FORJA, oroForja } from '../../../dominio/perfil/arsenal.js';
import { ESTADISTICAS, textoEstadistica } from '../equipo/estadisticas.js';
import { fichaObjeto } from '../inventario/ficha.js';

// Todo lo que da la pieza ya forjada: lo suyo más los extras de su set, sumado por estadística.
function estadisticas({ it, afijos }) {
  const total = { ...it.s };
  for (const [k, v] of afijos) total[k] = (total[k] || 0) + v;
  return Object.entries(total)
    .filter(([k, v]) => v && ESTADISTICAS[k])
    .map(([k, v]) => ({ n: ESTADISTICAS[k][0], valor: textoEstadistica(k, v), baja: v < 0 }));
}
// Lo que se enseña de una pieza antes de gastar nada en ella.
export function detallePieza(p, id) {
  const ficha = fichaObjeto(p, ITEM[id]),
    set = SETS[ficha.it.set],
    oro = oroForja(p, ficha.it.set),
    tengo = p[set.mat] || 0;
  return {
    it: ficha.it,
    tipo: ficha.tipo,
    rol: ficha.rol,
    sirve: ficha.sirve,
    set: { n: set.n, c: set.c, tengo: Object.keys(p.items).filter((x) => ITEM[x]?.set === ficha.it.set).length },
    estadisticas: estadisticas(ficha),
    costo: [
      { n: set.matn, cuesta: COSTO_FORJA.material, tengo, alcanza: tengo >= COSTO_FORJA.material },
      { n: 'de oro', cuesta: oro, tengo: p.gold, alcanza: p.gold >= oro },
    ],
  };
}
