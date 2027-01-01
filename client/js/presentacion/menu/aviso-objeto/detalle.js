import { ITEM } from '../../../dominio/objetos/catalogo.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { ESTADISTICAS, textoEstadistica } from '../equipo/estadisticas.js';
import { fichaObjeto } from '../inventario/ficha.js';

// Todo lo que da el objeto recién creado: lo suyo más los extras de su set, sumado por estadística.
function estadisticas({ it, afijos }) {
  const total = { ...it.s };
  for (const [k, v] of afijos) total[k] = (total[k] || 0) + v;
  return Object.entries(total)
    .filter(([k, v]) => v && ESTADISTICAS[k])
    .map(([k, v]) => ({ n: ESTADISTICAS[k][0], valor: textoEstadistica(k, v), baja: v < 0 }));
}
// Una línea del costo: cuánto pide, cuánto tienes y si alcanza.
export const lineaCosto = (n, cuesta, tengo) => ({ n, cuesta, tengo, alcanza: tengo >= cuesta });
// Lo que se enseña de un objeto antes de gastar nada en él.
export function detalleObjeto(p, id) {
  const ficha = fichaObjeto(p, ITEM[id]),
    set = SETS[ficha.it.set];
  return {
    it: ficha.it,
    tipo: ficha.tipo,
    rol: ficha.rol,
    sirve: ficha.sirve,
    set: set ? { n: set.n, c: set.c, tengo: Object.keys(p.items).filter((x) => ITEM[x]?.set === ficha.it.set).length } : null,
    estadisticas: estadisticas(ficha),
  };
}
