import { aspectoEquipo } from '../../../dominio/objetos/aspecto.js';
import { calidadDe } from '../../../dominio/objetos/calidad.js';
import { ITEM, rolOk } from '../../../dominio/objetos/catalogo.js';
import { KIND, KINDN, SLOTMAX, slotPrice } from '../../../dominio/objetos/equipo.js';
import { piedra } from '../../../dominio/objetos/piedras.js';
import { fuerzaDePieza, rayosEquipo } from '../../../dominio/objetos/rayos.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { comprarEspacio, quitarPieza } from '../../../dominio/perfil/arsenal.js';
import { porReparar, repararPuesto } from '../../../dominio/perfil/efectividad.js';
import { conEfectividad } from '../../../dominio/objetos/efectividad.js';
import { fichaObjeto } from '../inventario/ficha.js';
import { ESTADISTICAS } from './estadisticas.js';
import { mascotaPerfil } from './mascota.js';

const CASILLAS = ['casco', 'arma', 'guantes', 'cinturon', 'amuleto', 'mano', 'anillo', 'capa', 'armadura', 'botas'];

// Las 10 casillas alrededor del héroe. En partida, `nivel` dice cuáles piezas ya están activas y `perdido` lo que se gastaron.
export function casillasEquipo(p, nivel, perdido) {
  return CASILLAS.map((k) => {
    const it = ITEM[p.lo.find((x) => KIND[x] === k)],
      tipo = KINDN[k];
    if (!it) return { k, tipo, it: null };
    const ficha = fichaObjeto(p, it, perdido);
    return { k, tipo, ...ficha, activa: nivel == null || nivel >= it.lv, rayos: fuerzaDePieza(ficha.mejora, p.sk[it.id]) };
  });
}
// Lo que se le ve puesto al héroe del perfil.
export const aspectoPerfil = (p, espacios) =>
  aspectoEquipo(
    p.lo,
    p.lo.map((id) => [calidadDe(p, id).q]),
    espacios,
  );
// Los rayos que sueltan sus piezas y piedras desde +7.
export const rayosPerfil = (p, espacios) =>
  rayosEquipo(
    p.lo,
    p.lo.map((id) => [0, 0, p.up[id]]),
    p.lo.map((id) => p.sk[id]),
    espacios,
  );
function totales(piezas) {
  const T = {};
  for (const f of piezas.filter((x) => x.sirve))
    for (const s of [f.it.s, Object.fromEntries(f.afijos)])
      for (const [k, v] of Object.entries(conEfectividad(s, f.efectividad))) T[k] = (T[k] || 0) + v;
  return Object.entries(ESTADISTICAS)
    .map(([k, [n, pct, decimales = 0]]) => ({ n, pct, v: +((T[k] || 0) * (pct ? 100 : 1)).toFixed(decimales) }))
    .filter((x) => x.v)
    .map(({ n, pct, v }) => ({ n, valor: `${v < 0 ? '−' : '+'}${Math.abs(v)}${pct ? ' %' : ''}` }));
}
const setsPuestos = (piezas, rol) =>
  Object.keys(SETS)
    .filter((k) => piezas.some((f) => f.it.set === k))
    .map((k) => {
      const activas = piezas.filter((f) => f.it.set === k && f.estado !== 'nula' && rolOk(f.it.rol, rol)).length;
      return {
        n: SETS[k].n,
        c: SETS[k].c,
        activas,
        bonos: SETS[k].b.map(([piezasNecesarias, texto]) => ({
          piezas: piezasNecesarias,
          texto,
          activo: activas >= piezasNecesarias,
        })),
      };
    });

export function crearEquipoVM({ leer, guardar }) {
  return {
    estado() {
      const p = leer(),
        precio = slotPrice(p.slots + 1),
        gastadas = porReparar(p),
        piezas = p.lo
          .map((id) => ITEM[id])
          .filter(Boolean)
          .map((it) => ({ ...fichaObjeto(p, it), piedra: piedra(p.sk[it.id]) }));
      return {
        heroe: p.role,
        aspecto: aspectoPerfil(p),
        rayos: rayosPerfil(p),
        mascota: mascotaPerfil(p),
        casillas: casillasEquipo(p),
        usados: p.lo.length,
        espacios: p.slots,
        otroEspacio: p.slots < SLOTMAX ? { precio, sePuede: p.gold >= precio } : null,
        porReparar: gastadas.length
          ? {
              cuantas: gastadas.length,
              costo: gastadas.reduce((a, x) => a + x.costo, 0),
              urgentes: piezas.filter((f) => f.estado !== 'bien').length,
              nulas: piezas.filter((f) => f.estado === 'nula').length,
            }
          : null,
        piezas,
        totales: totales(piezas),
        sets: setsPuestos(piezas, p.role),
      };
    },
    quitar(id) {
      quitarPieza(leer(), id);
      guardar();
    },
    // Repara lo que llevas puesto hasta donde alcance el oro, empezando por lo más gastado.
    repararPuesto() {
      const r = repararPuesto(leer());
      if (r.reparadas) guardar();
      if (!r.quedan) return r.reparadas ? 'Todo lo que llevas puesto vuelve al 100 %.' : '';
      return `${r.reparadas ? `Reparaste ${r.reparadas}. ` : ''}Te faltan ${r.falta} de oro para ${r.reparadas ? 'lo demás' : 'repararlo'}.`;
    },
    comprarEspacio() {
      const r = comprarEspacio(leer());
      if (!r.ok) return `Necesitas ${r.precio} de oro para otro espacio.`;
      guardar();
      return '';
    },
  };
}
