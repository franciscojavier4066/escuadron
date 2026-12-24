import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { MATS, smCost } from '../../../dominio/objetos/mejora.js';
import { alcanza, disponibles, mejorar, sinGastar } from '../../../dominio/perfil/herrero.js';

// `leerMision` da { mid, materiales } de la partida actual, o null fuera de ella.
export function crearHerreroVM({ leer, guardar, leerMision }) {
  let gasto = sinGastar(),
    mensaje = '';
  function conseguido() {
    const m = leerMision();
    if (!m) return [0, 0, 0, 0];
    if (gasto.mid !== m.mid) gasto = sinGastar(m.mid);
    return m.materiales;
  }
  function objeto(p, it, hay) {
    const nivel = (p.up || {})[it.id] | 0,
      costo = smCost(nivel + 1);
    return {
      it,
      nivel,
      tipo: kindTxt(it.id),
      equipado: p.lo.includes(it.id),
      siguiente: costo && {
        nivel: nivel + 1,
        costo: `${Math.round(costo.p * 100)} % de éxito · ${costo.g} oro · ${costo.m.map(([i, n]) => n + ' ' + MATS[i].n.toLowerCase()).join(' · ')}`,
        sePuede: alcanza(p, costo, hay),
      },
    };
  }
  return {
    estado() {
      const p = leer(),
        tomado = conseguido(),
        hay = disponibles(p, gasto, tomado);
      return {
        mensaje,
        oro: p.gold,
        materiales: MATS.map((m, i) => ({ n: m.n, hay: hay[i] })),
        objetos: ITEMS.filter((it) => p.items[it.id])
          .sort((a, b) => p.lo.includes(b.id) - p.lo.includes(a.id) || b.lv - a.lv)
          .map((it) => objeto(p, it, hay)),
      };
    },
    abrir: () => (mensaje = ''),
    mejorar(id) {
      const tomado = conseguido(),
        r = mejorar(leer(), id, gasto, tomado);
      if (!r) return null;
      guardar();
      mensaje = r.exito ? `✔ ¡Éxito! ${ITEM[id].n} ahora es +${r.nivel}.` : `✖ Falló. ${ITEM[id].n} bajó a +${r.nivel}.`;
      return r;
    },
    // Lo que ya se usó de los materiales conseguidos en esa misión: no se entrega otra vez al terminar.
    gastado: (mid) => (gasto.mid === mid ? gasto.ru : [0, 0, 0, 0]),
  };
}
