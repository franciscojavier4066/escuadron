import { aspectoEquipo } from '../../../dominio/objetos/aspecto.js';
import { calidadDe } from '../../../dominio/objetos/calidad.js';
import { ITEM, rolOk } from '../../../dominio/objetos/catalogo.js';
import { KIND, KINDN, SLOTMAX, slotPrice } from '../../../dominio/objetos/equipo.js';
import { GEMS } from '../../../dominio/objetos/piedras.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { comprarEspacio, quitarPieza } from '../../../dominio/perfil/arsenal.js';
import { porReparar, repararPuesto } from '../../../dominio/perfil/efectividad.js';
import { conEfectividad } from '../../../dominio/objetos/efectividad.js';
import { fichaObjeto } from '../inventario/ficha.js';

const CASILLAS = ['casco', 'arma', 'guantes', 'cinturon', 'amuleto', 'mano', 'anillo', 'capa', 'armadura', 'botas'];
// [nombre, es porcentaje, decimales]
const ESTADISTICAS = {
  hp: ['Vida'],
  atk: ['Ataque'],
  ar: ['Armadura'],
  mr: ['Res. mágica'],
  sh: ['Escudo'],
  crit: ['Crítico', 1],
  dmg: ['Daño', 1],
  ls: ['Robo de vida', 1],
  cdr: ['Vel. de habilidades', 1],
  jump: ['Recarga del destello', 1],
  ap: ['Poder de habilidad'],
  mpen: ['Pen. mágica'],
  apen: ['Pen. de armadura'],
  ms: ['Vel. de movimiento', 1],
  as: ['Vel. de ataque', 1],
  ten: ['Tenacidad', 1],
  ren: ['Energía por segundo', 1, 1],
};

// Las 10 casillas alrededor del héroe. En partida, `nivel` dice cuáles piezas ya están activas y `perdido` lo que se gastaron.
export function casillasEquipo(p, nivel, perdido) {
  return CASILLAS.map((k) => {
    const it = ITEM[p.lo.find((x) => KIND[x] === k)],
      tipo = KINDN[k];
    return it ? { k, tipo, ...fichaObjeto(p, it, perdido), activa: nivel == null || nivel >= it.lv } : { k, tipo, it: null };
  });
}
// Lo que se le ve puesto al héroe del perfil.
export const aspectoPerfil = (p, espacios) =>
  aspectoEquipo(
    p.lo,
    p.lo.map((id) => [calidadDe(p, id).q]),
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
          .map((it) => ({ ...fichaObjeto(p, it), piedra: p.sk[it.id] ? { k: p.sk[it.id], ...GEMS[p.sk[it.id]] } : null }));
      return {
        heroe: p.role,
        aspecto: aspectoPerfil(p),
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
